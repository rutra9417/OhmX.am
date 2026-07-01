import { documentTypeLabels, formatFileSize } from '../lib/documents';

export function ProductDocumentList({ documents }: { documents: any[] }) {
  if (!documents?.length) {
    return (
      <div className="panel p-4">
        <h3 className="text-xl font-semibold">Документация</h3>
        <p className="mt-3 text-slate-300">Документы для этого товара пока не загружены.</p>
      </div>
    );
  }

  return (
    <div className="panel p-4">
      <h3 className="text-xl font-semibold">Документация</h3>
      <div className="mt-4 space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-primary">[{(doc.file_extension || 'pdf').toUpperCase()}] {documentTypeLabels[doc.document_type] || documentTypeLabels.other}</div>
              <div className="mt-1 font-medium text-white">{doc.document_name}</div>
              <div className="mt-1 text-sm text-slate-400">{(doc.file_extension || 'pdf').toUpperCase()} · {formatFileSize(doc.file_size)} · {(doc.language || 'ru').toUpperCase()}{doc.version ? ` · v${doc.version}` : ''}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a className="btn-secondary" href={doc.file_url} target="_blank" rel="noreferrer">Открыть</a>
              <a className="btn-primary" href={doc.file_url} download>Скачать</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
