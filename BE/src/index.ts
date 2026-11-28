import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { globalErrorHandler } from "./lib/ErrorHandler";
import v1Router from "./routes/v1Routes";
import v2Router from "./routes/v2Routes";
const app = express();
const allowedOrigins = process.env.FRONTEND_URL?.split(",") || [];
app.use(express.json());
app.use(
  cors({
    origin: function (origin, callback) {
      if (allowedOrigins.indexOf(<string>origin) !== -1 || !origin) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, // Allow cookies
  }),
);
app.use(cookieParser());
app.use(express.static("./public"));
// app.use(rateLimiterMiddleware(apiLimiter, userKeyGenerator));
app.get("/", async (req, res) => {
  res.json({ message: "Server is healthy", pid: process.pid });
  return;
});

app.use("/api/v1/", v1Router);
app.use("/api/v2/", v2Router, globalErrorHandler);

export default app;
