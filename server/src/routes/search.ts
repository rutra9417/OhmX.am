import { Router } from 'express';
import { db } from '../db.js';
import { toPublicProductDocumentDto, toPublicProductSearchDto } from '../utils/productDtos.js';
import { splitSearchTerms } from '../utils/searchRanking.js';
import { appendSalesModeWhere } from '../utils/salesMode.js';

const router = Router();
const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 100;
const DEFAULT_SUGGESTION_LIMIT = 8;
const MAX_SUGGESTION_LIMIT = 10;
const DOCUMENT_LIMIT = 20;

function parsePage(value: unknown) {
  const page = Number(value || 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseLimit(value: unknown, defaultLimit = DEFAULT_LIMIT, maxLimit = MAX_LIMIT) {
  const limit = Number(value || defaultLimit);
  if (!Number.isInteger(limit) || limit <= 0) return defaultLimit;
  return Math.min(limit, maxLimit);
}

function escapeLike(value: unknown) {
  return String(value || '').trim().replace(/[\\%_]/g, '\\$&');
}

function likePattern(value: unknown) {
  return `%${escapeLike(value)}%`;
}

function prefixPattern(value: unknown) {
  return `${escapeLike(value)}%`;
}

function productSearchSql() {
  return `(
    p.sku LIKE ? ESCAPE '\\'
    OR COALESCE(p.supplier_reference, '') LIKE ? ESCAPE '\\'
    OR p.name_ru LIKE ? ESCAPE '\\'
    OR p.name_en LIKE ? ESCAPE '\\'
    OR p.name_hy LIKE ? ESCAPE '\\'
    OR b.name LIKE ? ESCAPE '\\'
    OR c.name_ru LIKE ? ESCAPE '\\'
    OR s.name LIKE ? ESCAPE '\\'
    OR COALESCE(p.short_description_ru, '') LIKE ? ESCAPE '\\'
    OR EXISTS (
      SELECT 1
      FROM product_documents d
      WHERE d.product_id = p.id
        AND d.is_public = 1
        AND COALESCE(d.is_active, 1) = 1
        AND (d.document_name LIKE ? ESCAPE '\\' OR d.document_type LIKE ? ESCAPE '\\')
    )
  )`;
}

function pushProductSearchParams(params: any[], pattern: string) {
  for (let i = 0; i < 11; i += 1) params.push(pattern);
}

function appendProductSearchWhere(where: string[], params: any[], qRaw: string) {
  const clauses: string[] = [];
  clauses.push(productSearchSql());
  pushProductSearchParams(params, likePattern(qRaw));

  const terms = splitSearchTerms(qRaw).filter((term) => term.length >= 2).slice(0, 5);
  if (terms.length > 1) {
    const termClauses: string[] = [];
    for (const term of terms) {
      termClauses.push(productSearchSql());
      pushProductSearchParams(params, likePattern(term));
    }
    clauses.push(`(${termClauses.join(' AND ')})`);
  }

  where.push(`(${clauses.join(' OR ')})`);
}

function productScoreSql() {
  return `(
    CASE WHEN UPPER(p.sku) = UPPER(?) OR UPPER(COALESCE(p.supplier_reference, '')) = UPPER(?) THEN 10000 ELSE 0 END
    + CASE WHEN UPPER(p.sku) LIKE UPPER(?) ESCAPE '\\' OR UPPER(COALESCE(p.supplier_reference, '')) LIKE UPPER(?) ESCAPE '\\' THEN 6000 ELSE 0 END
    + CASE WHEN UPPER(p.name_ru) LIKE UPPER(?) ESCAPE '\\' THEN 4000 ELSE 0 END
    + CASE WHEN UPPER(p.name_ru) LIKE UPPER(?) ESCAPE '\\' THEN 2500 ELSE 0 END
    + CASE WHEN UPPER(b.name) LIKE UPPER(?) ESCAPE '\\' THEN 1800 ELSE 0 END
    + CASE WHEN UPPER(c.name_ru) LIKE UPPER(?) ESCAPE '\\' THEN 1200 ELSE 0 END
    + CASE WHEN UPPER(s.name) LIKE UPPER(?) ESCAPE '\\' THEN 900 ELSE 0 END
    + CASE WHEN UPPER(COALESCE(p.short_description_ru, '')) LIKE UPPER(?) ESCAPE '\\' THEN 400 ELSE 0 END
  )`;
}

function productScoreParams(qRaw: string) {
  const prefix = prefixPattern(qRaw);
  const contains = likePattern(qRaw);
  return [qRaw, qRaw, prefix, prefix, prefix, contains, contains, contains, contains, contains];
}

function buildCategoryUrl(category: any, categoriesById: Map<number, any>) {
  const trail: any[] = [];
  let current = category;
  const seen = new Set<number>();

  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    trail.unshift(current);
    current = current.parent_id ? categoriesById.get(Number(current.parent_id)) : null;
  }

  return `/catalog/${trail.map((item) => item.slug).filter(Boolean).join('/')}`;
}

router.get('/suggestions', (req, res) => {
  const qRaw = String(req.query.q || '').trim();
  if (qRaw.length < 2) return res.json({ suggestions: [] });

  const suggestionLimit = parseLimit(req.query.limit, DEFAULT_SUGGESTION_LIMIT, MAX_SUGGESTION_LIMIT);
  const scoreSql = productScoreSql();
  const searchParams: any[] = [];
  const where = ['p.is_active = 1'];
  appendProductSearchWhere(where, searchParams, qRaw);
  const whereSql = where.join(' AND ');

  const productSuggestions = db.prepare(`
    SELECT p.id, p.sku, p.slug, p.name_ru, p.brand_id, p.series_id,
      COALESCE(p.primary_category_id, p.category_id) AS category_id,
      b.name as brand_name,
      (SELECT image_url FROM product_images i WHERE i.product_id = p.id ORDER BY i.is_cover DESC, i.sort_order, i.id LIMIT 1) AS cover_image,
      ${scoreSql} AS score
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)
    LEFT JOIN series s ON s.id = p.series_id
    WHERE ${whereSql}
    ORDER BY score DESC, p.id DESC
    LIMIT ?
  `).all(...productScoreParams(qRaw), ...searchParams, suggestionLimit) as any[];

  const productItems = productSuggestions.map((product: any) => ({
    id: `product-${product.id}`,
    type: 'product',
    label: product.name_ru,
    detail: [product.brand_name, product.sku ? `SKU ${product.sku}` : ''].filter(Boolean).join(' · '),
    value: product.sku || product.name_ru,
    url: `/product/${product.slug}`,
    imageUrl: product.cover_image || '',
    score: Number(product.score || 0),
  }));

  const relatedProductItems = (() => {
    const includeRelated = req.query.related === '1' || req.query.related === 'true';
    if (!includeRelated || productSuggestions.length === 0 || productSuggestions.length >= suggestionLimit) return [];

    const directIds = [...new Set(productSuggestions.map((product: any) => Number(product.id)).filter(Boolean))];
    const brandIds = [...new Set(productSuggestions.map((product: any) => Number(product.brand_id)).filter(Boolean))];
    const seriesIds = [...new Set(productSuggestions.map((product: any) => Number(product.series_id)).filter(Boolean))];
    const categoryIds = [...new Set(productSuggestions.map((product: any) => Number(product.category_id)).filter(Boolean))];
    const relatedClauses: string[] = [];
    const relatedParams: any[] = [];

    if (seriesIds.length) {
      relatedClauses.push(`p.series_id IN (${seriesIds.map(() => '?').join(',')})`);
      relatedParams.push(...seriesIds);
    }
    if (brandIds.length) {
      relatedClauses.push(`p.brand_id IN (${brandIds.map(() => '?').join(',')})`);
      relatedParams.push(...brandIds);
    }
    if (categoryIds.length) {
      const categoryPlaceholders = categoryIds.map(() => '?').join(',');
      relatedClauses.push(`(
        COALESCE(p.primary_category_id, p.category_id) IN (${categoryPlaceholders})
        OR EXISTS (
          SELECT 1 FROM product_categories pc
          WHERE pc.product_id = p.id AND pc.category_id IN (${categoryPlaceholders})
        )
      )`);
      relatedParams.push(...categoryIds, ...categoryIds);
    }
    if (!relatedClauses.length || !directIds.length) return [];

    const directPlaceholders = directIds.map(() => '?').join(',');
    const relatedLimit = Math.max(0, suggestionLimit - productSuggestions.length);
    const rows = db.prepare(`
      SELECT p.id, p.sku, p.slug, p.name_ru, p.brand_id, p.series_id,
        COALESCE(p.primary_category_id, p.category_id) AS category_id,
        b.name as brand_name,
        (SELECT image_url FROM product_images i WHERE i.product_id = p.id ORDER BY i.is_cover DESC, i.sort_order, i.id LIMIT 1) AS cover_image
      FROM products p
      LEFT JOIN brands b ON b.id = p.brand_id
      WHERE p.is_active = 1
        AND p.id NOT IN (${directPlaceholders})
        AND (${relatedClauses.join(' OR ')})
      ORDER BY p.is_featured DESC, p.id DESC
      LIMIT ?
    `).all(...directIds, ...relatedParams, relatedLimit) as any[];

    return rows.map((product: any) => {
      const score = -1000
        + (seriesIds.includes(Number(product.series_id)) ? 80 : 0)
        + (brandIds.includes(Number(product.brand_id)) ? 50 : 0)
        + (categoryIds.includes(Number(product.category_id)) ? 35 : 0);
      return {
        id: `product-${product.id}`,
        type: 'product',
        label: product.name_ru,
        detail: ['Похожий товар', product.brand_name, product.sku ? `SKU ${product.sku}` : ''].filter(Boolean).join(' · '),
        value: product.sku || product.name_ru,
        url: `/product/${product.slug}`,
        imageUrl: product.cover_image || '',
        score,
      };
    });
  })();

  const categoryPattern = likePattern(qRaw);
  const categoryPrefix = prefixPattern(qRaw);
  const categories = db.prepare(`
    SELECT id, parent_id, name_ru, name_en, slug,
      (CASE WHEN name_ru LIKE ? ESCAPE '\\' THEN 1200 ELSE 0 END
       + CASE WHEN name_ru LIKE ? ESCAPE '\\' THEN 800 ELSE 0 END
       + CASE WHEN slug LIKE ? ESCAPE '\\' THEN 300 ELSE 0 END) AS score
    FROM categories
    WHERE is_active = 1
      AND COALESCE(is_public, 1) != 0
      AND (name_ru LIKE ? ESCAPE '\\' OR name_en LIKE ? ESCAPE '\\' OR slug LIKE ? ESCAPE '\\')
    ORDER BY score DESC, sort_order ASC, name_ru ASC
    LIMIT 5
  `).all(categoryPrefix, categoryPattern, categoryPattern, categoryPattern, categoryPattern, categoryPattern) as any[];
  const categoryParents = db.prepare('SELECT id, parent_id, slug FROM categories WHERE is_active = 1 AND COALESCE(is_public, 1) != 0').all() as any[];
  const categoriesById = new Map([...categoryParents, ...categories].map((category) => [Number(category.id), category]));
  const categorySuggestions = categories.map((category: any) => ({
    id: `category-${category.id}`,
    type: 'category',
    label: category.name_ru,
    detail: 'Категория',
    value: category.name_ru,
    url: buildCategoryUrl(category, categoriesById),
    score: Number(category.score || 0),
  }));

  const brandSuggestions = (db.prepare(`
    SELECT id, name, slug, country,
      (CASE WHEN name LIKE ? ESCAPE '\\' THEN 1000 ELSE 0 END
       + CASE WHEN name LIKE ? ESCAPE '\\' THEN 700 ELSE 0 END
       + CASE WHEN slug LIKE ? ESCAPE '\\' THEN 250 ELSE 0 END) AS score
    FROM brands
    WHERE is_active = 1
      AND (name LIKE ? ESCAPE '\\' OR slug LIKE ? ESCAPE '\\' OR country LIKE ? ESCAPE '\\')
    ORDER BY score DESC, sort_order ASC, name ASC
    LIMIT 4
  `).all(categoryPrefix, categoryPattern, categoryPattern, categoryPattern, categoryPattern, categoryPattern) as any[])
    .map((brand: any) => ({
      id: `brand-${brand.id}`,
      type: 'brand',
      label: brand.name,
      detail: brand.country ? `Бренд · ${brand.country}` : 'Бренд',
      value: brand.name,
      url: `/brands/${brand.slug}`,
      score: Number(brand.score || 0),
    }));

  const suggestions = [...productItems, ...relatedProductItems, ...categorySuggestions, ...brandSuggestions]
    .sort((a, b) => b.score - a.score)
    .slice(0, suggestionLimit)
    .map(({ score, ...suggestion }) => suggestion);

  res.json({ suggestions });
});

router.get('/', (req, res) => {
  const qRaw = String(req.query.q || '').trim();
  const page = parsePage(req.query.page);
  const limit = parseLimit(req.query.limit);
  const offset = (page - 1) * limit;

  if (!qRaw) {
    return res.json({
      query: '',
      products: [],
      documents: [],
      pagination: { page, limit, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    });
  }

  const where = ['p.is_active = 1'];
  const params: any[] = [];
  appendProductSearchWhere(where, params, qRaw);
  appendSalesModeWhere(where, params, req.query.saleMode);
  const whereSql = where.join(' AND ');

  const total = Number((db.prepare(`
    SELECT COUNT(*) AS count
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)
    LEFT JOIN series s ON s.id = p.series_id
    WHERE ${whereSql}
  `).get(...params) as any)?.count || 0);

  const scoreSql = productScoreSql();
  const rows = db.prepare(`
    SELECT
      p.id, p.sku, p.name_ru, p.name_hy, p.name_en, p.slug,
      p.brand_id, p.series_id, p.primary_category_id, p.category_id,
      p.short_description_ru, p.price_amd, p.currency, p.unit, p.show_price, p.availability_status,
      b.name as brand_name, b.slug as brand_slug,
      c.name_ru as category_name, c.slug as category_slug,
      s.name as series_name, s.slug as series_slug,
      (SELECT image_url FROM product_images i WHERE i.product_id = p.id AND i.is_cover = 1 ORDER BY i.sort_order LIMIT 1) AS cover_image,
      (SELECT COUNT(*) FROM product_documents d WHERE d.product_id = p.id AND d.is_public = 1 AND COALESCE(d.is_active, 1) = 1) AS documents_count,
      COALESCE((SELECT SUM(st.available_quantity) FROM stock st WHERE st.product_id = p.id), 0) AS available_quantity,
      COALESCE((SELECT GROUP_CONCAT(pc.category_id) FROM product_categories pc WHERE pc.product_id = p.id), '') AS category_ids_csv,
      ${scoreSql} AS search_score
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)
    LEFT JOIN series s ON s.id = p.series_id
    WHERE ${whereSql}
    ORDER BY search_score DESC, p.is_featured DESC, p.id DESC
    LIMIT ? OFFSET ?
  `).all(...productScoreParams(qRaw), ...params, limit, offset) as any[];

  const products = rows.map(toPublicProductSearchDto).filter((product: any) => product?.id && product?.slug);

  const documentPattern = likePattern(qRaw);
  const documentRows = db.prepare(`
    SELECT
      d.id, d.document_name, d.document_type, d.file_url, d.file_extension, d.file_size, d.language, d.version, d.sort_order,
      p.slug as product_slug, p.sku, p.name_ru, b.name as brand_name,
      (CASE WHEN d.document_name LIKE ? ESCAPE '\\' THEN 1000 ELSE 0 END
       + CASE WHEN p.sku LIKE ? ESCAPE '\\' THEN 700 ELSE 0 END
       + CASE WHEN p.name_ru LIKE ? ESCAPE '\\' THEN 500 ELSE 0 END
       + CASE WHEN b.name LIKE ? ESCAPE '\\' THEN 300 ELSE 0 END) AS score
    FROM product_documents d
    JOIN products p ON p.id = d.product_id
    LEFT JOIN brands b ON b.id = p.brand_id
    WHERE p.is_active = 1
      AND d.is_public = 1
      AND COALESCE(d.is_active, 1) = 1
      AND (d.document_name LIKE ? ESCAPE '\\' OR d.document_type LIKE ? ESCAPE '\\' OR p.sku LIKE ? ESCAPE '\\' OR p.name_ru LIKE ? ESCAPE '\\' OR b.name LIKE ? ESCAPE '\\')
    ORDER BY score DESC, d.sort_order ASC, d.id DESC
    LIMIT ?
  `).all(documentPattern, documentPattern, documentPattern, documentPattern, documentPattern, documentPattern, documentPattern, documentPattern, documentPattern, DOCUMENT_LIMIT) as any[];

  const documents = documentRows
    .map((doc: any) => {
      const publicDocument = toPublicProductDocumentDto(doc);
      return {
        id: publicDocument.id,
        document_name: publicDocument.document_name,
        document_type: publicDocument.document_type,
        file_url: publicDocument.file_url,
        file_extension: publicDocument.file_extension,
        file_size: publicDocument.file_size,
        language: publicDocument.language,
        version: publicDocument.version,
        sort_order: publicDocument.sort_order,
        product_slug: doc.product_slug,
        sku: doc.sku,
        name_ru: doc.name_ru,
        brand_name: doc.brand_name,
      };
    })
    .filter((doc) => doc.file_url);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.json({
    query: qRaw,
    products,
    documents,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

export default router;
