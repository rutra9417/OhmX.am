# Production Baseline Audit - OhmX.am

> Local workspace note: the current active local workspace is `/home/art/OhmX.am`. Historical production/VPS paths in this baseline are audit evidence from 2026-05-21 and are not the local working root.

**Date of Audit:** 2026-05-21 05:46 UTC

**Server/IP:**
- SSH Host: art@139.59.55.190
- Public IPv4: 206.189.143.74
- Public URL: http://206.189.143.74/

**Project Paths:**
- Active local workspace now: /home/art/OhmX.am
- Historical production path at audit time: /home/art/.openclaw/workspace/OhmX.am

**Service Status (`ohmx.service`):**
```
● ohmx.service - OhmX.am production server
     Loaded: loaded (/home/art/.config/systemd/user/ohmx.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-05-21 04:46:59 UTC; 57min ago
   Main PID: 23554 (node)
      Tasks: 7 (limit: 9484)
     Memory: 41.0M (peak: 41.6M)
        CPU: 3.084s
     CGroup: /user.slice/user-1000.slice/user@1000.service/app.slice/ohmx.service
             └─23554 /usr/bin/node dist/server.js

May 21 04:46:59 rutra systemd[973]: Started OhmX.am production server.
May 21 04:47:03 rutra node[23554]: OhmX.am on http://localhost:8081 (api: /api/health, built client: yes)
```
*Note: Service stability during restarts was verified in P0 task. No EADDRINUSE or Failed to kill control group errors were observed after the service file modification.*

**Nginx/API Status:**
- `nginx -t`: Skipped due to sudo password requirement (risk identified)
- `curl -i http://127.0.0.1:8081/api/health`: HTTP/1.1 200 OK
- `curl -i http://206.189.143.74/api/health`: HTTP/1.1 200 OK
- `curl -I http://206.189.143.74/`: HTTP/1.1 200 OK

**Database Counts (SQLite: /home/art/.openclaw/workspace/OhmX.am/data/electro.db):**
- Database size: 21M
```json
{
  "categories": 234,
  "sqlite_sequence": 13,
  "brands": 45,
  "series": 246,
  "products": 5306,
  "product_features": 5306,
  "product_images": 6979,
  "product_documents": 0,
  "warehouses": 5,
  "stock": 26530,
  "orders": 2,
  "order_items": 2,
  "admin_users": 1,
  "import_logs": 10,
  "product_categories": 10735
}
```

**Storage Summary (/home/art/.openclaw/workspace/OhmX.am/storage/):**
- Total size: 50M
- Number of files: 349
- Empty files: 0
- Public accessibility: Verified HTTP/1.1 200 OK for a sample image: http://206.189.143.74/storage/images/subcategory-11650-офисное-и-промышленное-освещение.jpg

**Frontend Routes Status (HTTP status 200 OK for all checked routes):**
- `/`
- `/catalog`
- `/search`
- `/brands`
- `/admin`
- `/catalog/11607-автоматы-и-защита` (sample category)
- `/product/088u0093-смесительный-узел-с-3-х-скоростным-насосом-ups-15-40-fhm-c5` (sample product)

**Risks Found:**
1.  **Disk Usage:** Filesystem `/dev/vda1` is 82% used (4.4GB available out of 24GB). This is a critical concern for future operations and stability.
2.  **`sudo` Access Limitations:** Inability to execute `sudo nginx -t`, `sudo tail /var/log/nginx/error.log`, and `sudo tail /var/log/nginx/access.log` due to `sudo` password requirement. This hinders full audit and real-time monitoring of Nginx.
3.  **`npm audit` Vulnerabilities:**
    *   **esbuild (moderate):** enables any website to send any requests to the development server and read the response.
    *   **vite (moderate):** Vulnerable to Path Traversal in Optimized Deps `.map` Handling.
4.  **`ohmx.service` `npm` wrapper (resolved):** Initially, the service used `npm run start`, leading to `EADDRINUSE` and `Failed to kill control group` errors during restarts. This has been resolved by directly executing `node dist/server.js` and configuring `KillMode=control-group`.
5.  **Unidentified asset/artifact directories:** Several directories within `/home/art/OhmX.am` (e.g., `розетки и выключатели`, `Baners`, `asset-collection-template`, `breads logo`, `csv`, `import/generated/`) appear to be old asset collections or project artifacts that are not part of the active `client`/`server` structure, consuming significant disk space.
6.  **Node.js Version:** `v24.15.0`. While current, long-term support (LTS) status should be considered for production environments.
7.  **Backup Status:** The `/home/art/OhmX.am/backups` directory is quite large (683M), indicating backups exist, but their recency, integrity, and off-site replication status are unknown.
8.  **`.env` file existence:** A `.env` file exists at `/home/art/OhmX.am/.env`. Its contents were not inspected due to security rules, but its presence confirms potential environment-specific configurations that must be handled carefully.

**Recommended Next Steps:**
1.  **Immediate Disk Cleanup:** Prioritize clearing non-critical caches and temporary files (e.g., `npm` cache, `~/.cache`, `OhmX.am/tmp`).
2.  **Address `sudo` Access:** Work with the user to establish a secure method for executing `sudo` commands (e.g., `sudoers` configuration for specific commands without password, or using `pkexec`) to enable full `nginx` management and log access.
3.  **Resolve `npm audit` Vulnerabilities:** Update `vite` and `esbuild` to their recommended versions to address the moderate vulnerabilities.
4.  **Review and Manage Old Assets/Artifacts:** Carefully review the identified unused/redundant asset directories within `OhmX.am` workspace. Create a plan to either move them to long-term storage or safely delete them after confirmation.
5.  **Backup Strategy Review:** Work with the user to verify the current backup strategy for `/home/art/OhmX.am/backups` and `data/electro.db`, including their recency, integrity, and off-site replication. Define a policy for managing old backups.
6.  **Node.js LTS consideration:** Recommend moving to a Node.js LTS version for long-term production stability if the current version is not LTS.
7.  **Nginx Configuration Review:** Once `sudo` access is resolved, perform a detailed review of `/etc/nginx/conf.d/ohmx.conf` for security best practices (e.g., security headers, rate limiting, proper error handling).
