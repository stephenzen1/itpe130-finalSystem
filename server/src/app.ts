import cors from "cors";
import express from "express";
import { config } from "./config";
import { errorHandler } from "./errorHandler";
import { notFound } from "./errors";
import { booksRouter } from "./routes/books";
import { borrowRecordsRouter } from "./routes/borrowRecords";
import { membersRouter } from "./routes/members";
import { statsRouter } from "./routes/stats";

export const app = express();

app.use(cors({ origin: config.clientOrigin })); // only our React app may call from a browser
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/stats", statsRouter);
app.use("/api/books", booksRouter);
app.use("/api/members", membersRouter);
app.use("/api/borrow-records", borrowRecordsRouter);

// Anything that matched no route above.
app.use(() => {
  throw notFound("Route");
});

// Must be last: handles every error thrown above.
app.use(errorHandler);
