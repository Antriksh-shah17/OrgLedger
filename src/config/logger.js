import winston, { createLogger, format, transports } from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import fs from "fs";

const { combine, timestamp, errors, splat, json, colorize, printf } = format;

const logsDir = path.join(process.cwd(), "logs");

// Create logs directory if it doesn't exist
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define custom log levels
const customLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4
  },
  colors: {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'white'
  }
};

const level = process.env.LOG_LEVEL || "info";

const consoleFormat = combine(
  colorize({ all: true }),
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  splat(),
  printf(({ timestamp: ts, level: lvl, message, stack, ...meta }) => {
    const metadata = Object.keys(meta).length
      ? ` ${JSON.stringify(meta)}`
      : "";

    return `${ts} [${lvl}] ${stack || message}${metadata}`;
  })
);

const fileFormat = combine(
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  splat(),
  json()
);

const logger = createLogger({
  levels: customLevels.levels,
  level,
  format: combine(timestamp(), errors({ stack: true }), splat(), json()),
  defaultMeta: { service: "finance-backend" },
  transports: [
    // Console transport
    new transports.Console({
      format: consoleFormat
    }),
    // Error logs (daily)
    new DailyRotateFile({
      dirname: logsDir,
      filename: "error-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "error",
      format: fileFormat,
      zippedArchive: false,
      maxSize: "5m",
      maxFiles: "14d"
    }),
    // Success/info logs (daily)
    new DailyRotateFile({
      dirname: logsDir,
      filename: "success-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "info",
      format: fileFormat,
      zippedArchive: false,
      maxSize: "5m",
      maxFiles: "14d"
    }),
    // HTTP request logs
    new transports.File({
      filename: path.join(logsDir, "http.log"),
      level: "http",
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true
    })
  ]
});

// Add colors to custom levels
winston.addColors(customLevels.colors);

export { logger };
