# ContractFlow
Terminal 1: cd server && npm install && npm run dev   (API on :4000)
Terminal 2: cd client && npm install && npm run dev   (UI on :5173, proxies /api)
Sign in with any demo account (password Demo@123): admin@, legal@, contracts@, dept@, approver@, employee@ contractflow.local
Data lives in server/data/*.json (seeded on first start). Backups go to server/data/backups before important writes. Uploads go to server/uploads/.
To reset the demo data, stop the server and delete server/data/*.json.
Note: local JSON storage suits one machine. It is not suitable for secure multi-user production deployment without added security and infrastructure.
# ContractFlow
