import express from "express";
import cors from "cors";
import { init } from "./utils/store.js";
import { seed } from "./utils/seed.js";
import { seed2 } from "./utils/seed2.js";
import { refreshStatuses } from "./utils/refresh.js";
import {
  requests,
  templates,
  clauses,
  obligations,
  renewals,
} from "./routes/modules.js";
import approvals from "./routes/approvals.js";
import misc from "./routes/misc.js";
import auth from "./routes/auth.js";
import contracts from "./routes/contracts.js";
import documents from "./routes/documents.js";
await init();
await seed();
await seed2();
await refreshStatuses();
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/api/auth", auth);
app.use("/api/contracts", contracts);
app.use("/api/documents", documents);
app.use("/api/requests", requests);
app.use("/api/templates", templates);
app.use("/api/clauses", clauses);
app.use("/api/obligations", obligations);
app.use("/api/renewals", renewals);
app.use("/api/approvals", approvals);
app.use("/api", misc);
app.use("/api", (req, res) =>
  res
    .status(404)
    .json({ error: `No endpoint for ${req.method} ${req.originalUrl}` }),
);
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(500)
    .json({ error: "Something failed on the server. Check the server log." });
});
app.listen(process.env.PORT || 4000, () => console.log('ContractFlow API running'));
