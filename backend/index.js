import express from "express";
import zlib from "zlib";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { connectDB } from "./utils/db.js";
import { propertyRouter } from "./routes/propertyRoutes.js";
import { router as userRouter } from "./routes/userRoutes.js";
import { bookingRouter } from "./routes/bookingRoutes.js";
import { hostRouter } from "./routes/hostRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (
        origin === CLIENT_URL ||
        origin === "http://127.0.0.1:5173" ||
        origin === "http://localhost:5173" ||
        /\.vercel\.app$/.test(origin)
      ) {
        return cb(null, true);
      }
      return cb(null, true);
    },
    credentials: true,
  })
);

// Lightweight response-time header
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const origEnd = res.end.bind(res);
  res.end = (...args) => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) {
      res.setHeader("X-Response-Time", `${ms.toFixed(1)}ms`);
    }
    return origEnd(...args);
  };
  next();
});

// Built-in gzip compression for uncached JSON responses
app.use((req, res, next) => {
  const accept = String(req.headers["accept-encoding"] || "");
  if (!accept.includes("gzip") || req.method === "HEAD") return next();

  const origJson = res.json.bind(res);
  res.json = (body) => {
    const jsonStr = JSON.stringify(body);
    if (!jsonStr || jsonStr.length < 1024) {
      return origJson(body);
    }
    const compressed = zlib.gzipSync(Buffer.from(jsonStr));
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("Content-Length", compressed.length);
    return res.end(compressed);
  };
  next();
});

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));
app.use(cookieParser());

// Lazy DB init once per serverless cold start
let dbInitPromise = null;
app.use(async (_req, _res, next) => {
  if (!dbInitPromise) {
    dbInitPromise = connectDB();
  }
  await dbInitPromise;
  next();
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", app: "HomelyHub API" });
});

app.use("/api/v1/rent/listing", propertyRouter);
app.use("/api/v1/rent/user", userRouter);
app.use("/api/v1/rent/user/booking", bookingRouter);
app.use("/api/v1/rent/host", hostRouter);

app.use((req, res) => {
  res.status(404).json({
    status: "fail",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  res.status(err.statusCode || 500).json({
    status: "error",
    message: err.message || "Internal server error",
  });
});

// Start listening locally; Vercel invokes the default exported Express app directly
if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`HomelyHub backend running at http://localhost:${PORT}`);
    });
  });
}

export default app;
