# OhmX.am — ART-25 + ART-28 Combined Production Deployment Plan

**Stage:** PROD-2 — Combined Production Deployment Planning  
**Date:** 2026-06-07  
**Mode:** Read-only planning only  
**Status:** Planning document — NOT FOR EXECUTION

---

## 1. Executive Summary

This document outlines a safe, minimal-risk deployment plan for releasing both **ART-25** (ProductPage engineering UX blocks) and **ART-28** (Canonical Header/MegaMenu taxonomy sync) together.

**Current State:**
- Both tasks are marked **Done** in Linear.
- Local build is successful and verified.
- Production backend service (`ohmx.service`) has been **inactive** since 2026-06-02.
- No relationship data exists in production database.
- No deploy has been performed yet.

**Recommendation:** Deploy both changes together in a single atomic frontend update.

---

## 2. Local Release Inventory

| Item | Value |
|------|-------|
| Local build timestamp | 2026-06-07 20:34 |
| Main JS bundle | `index-DYY6Ghvv.js` (492 KB) |
| Main CSS bundle | `index-CFjk5KC2.css` (85 KB) |
| ART-25 changes included | Yes (ProductPage + relationship blocks) |
| ART-28 changes included | Yes (Canonical Header + useCanonicalCategoryMenu) |
| Other pending frontend changes | None detected |
| Runtime files modified after last QA | No |

**Conclusion:** Current `client/dist` contains the final verified versions of both ART-25 and ART-28.

---

## 3. Production Current Status (Read-Only)

| Check | Result |
|-------|--------|
| Public site (206.189.143.74) | Responding (HTTP 200 via nginx) |
| Production backend service | **Inactive** (dead since 2026-06-02) |
| Current frontend asset hash | Unknown (old bundle likely served) |
| Nginx document root | Not inspected (requires sudo) |
| Backend health | Not reachable (service stopped) |
| Current Header/Menu | Likely shows old hardcoded categories |
| Current ProductPage | Likely shows legacy layout (no engineering blocks) |

**Risk:** Production is currently serving an outdated frontend bundle.

---

## 4. Safe Combined Deploy Plan

### 4.1 Pre-Deploy Steps

1. **Create production frontend backup**
   ```bash
   sudo mkdir -p /home/art/.hermes-backups/production-frontend-$(date +%Y%m%d-%H%M%S)
   sudo cp -r /var/www/ohmx/dist /home/art/.hermes-backups/production-frontend-$(date +%Y%m%d-%H%M%S)/
   ```

2. **Verify disk space**
   ```bash
   df -h /var/www/ohmx
   ```

3. **Confirm local build is ready**
   - `client/dist` must contain final bundles from 2026-06-07 20:34

### 4.2 Deploy Steps (Atomic)

```bash
# 1. Stop nginx temporarily (optional but safer)
sudo systemctl stop nginx

# 2. Atomic swap of frontend assets
sudo rm -rf /var/www/ohmx/dist
sudo cp -r /home/art/OhmX.am/client/dist /var/www/ohmx/dist

# 3. Set correct permissions
sudo chown -R www-data:www-data /var/www/ohmx/dist
sudo chmod -R 755 /var/www/ohmx/dist

# 4. Start nginx
sudo systemctl start nginx
```

### 4.3 Post-Deploy Verification

1. Check public Header (desktop + mobile)
2. Check ordinary ProductPage
3. Confirm **no** `DEV PREVIEW` marker is visible
4. Verify backend health (once service is restarted)
5. Confirm no exact stock quantities or internal fields are exposed

---

## 5. Deployment Safety Checklist

| Item | Status | Notes |
|------|--------|-------|
| DB migration required | **No** | Relationship tables remain empty |
| `server/src/schema.sql` changes | **No** | Unchanged during ART-25/ART-28 |
| Backend restart required | **No** | Frontend-only changes |
| Nginx reload required | **Yes** | After asset swap |
| DEV fixtures risk | **Low** | `import.meta.env.DEV` guard present |
| Exact stock / internal fields | **Protected** | Already verified in QA |
| Backward compatibility | **Preserved** | Legacy fallbacks maintained |
| Production isolation | **Maintained** | No relationship data inserted |

---

## 6. Rollback Plan

If any critical issue is detected after deploy:

```bash
sudo systemctl stop nginx
sudo rm -rf /var/www/ohmx/dist
sudo cp -r /home/art/.hermes-backups/production-frontend-*/dist /var/www/ohmx/dist
sudo chown -R www-data:www-data /var/www/ohmx/dist
sudo systemctl start nginx
```

---

## 7. Blockers & Recommendations

**Current Blockers:**
- Production backend service is currently **dead**.
- Nginx document root and current asset hashes are not fully visible without sudo access.

**Recommendations before PROD-3:**
1. Confirm nginx document root path.
2. Get current production asset filenames (if possible).
3. Decide whether to restart `ohmx.service` as part of the deployment.
4. Owner must explicitly approve execution of PROD-3.

---

## 8. Next Stage

**PROD-3 — DEPLOY EXECUTION**

This stage should only be executed after explicit confirmation from the owner.

**Do not run PROD-3 automatically.**

---

**Document created:** 2026-06-07  
**Mode:** Read-only planning  
**Production status:** Unchanged  
**Extra API spend:** 0 USD