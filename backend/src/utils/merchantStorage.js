import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// src directory
const srcRoot = path.resolve(__dirname, "..");

// Private merchant document directory
const merchantPendingApplicationFolder = path.join(
  srcRoot,
  "private_uploads",
  "merchants/pendingApplications",
);

const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

export const saveMerchantDocument = async (merchantId, file) => {
  if (!merchantId || !file?.buffer) {
    throw new Error("Invalid merchant document.");
  }

  const extension = allowedMimeTypes[file.mimetype];

  if (!extension) {
    throw new Error("Unsupported document type.");
  }

  const merchantDirectory = path.join(
    merchantPendingApplicationFolder,
    String(merchantId),
  );

  await fs.mkdir(merchantDirectory, {
    recursive: true,
  });

  const fileName = `${randomUUID()}${extension}`;

  const filePath = path.join(merchantDirectory, fileName);

  await fs.writeFile(filePath, file.buffer, {
    flag: "wx",
    mode: 0o600,
  });

  // Save relative path for database storage
  return path.relative(srcRoot, filePath);
};

export const deleteMerchantDocuments = async (filePaths = []) => {
  await Promise.all(
    filePaths.filter(Boolean).map(async (relativePath) => {
      const absolutePath = path.resolve(srcRoot, relativePath);

      // Prevent deleting files outside private storage
      const relativeToStorage = path.relative(
        merchantPendingApplicationFolder,
        absolutePath,
      );

      if (
        relativeToStorage.startsWith("..") ||
        path.isAbsolute(relativeToStorage)
      ) {
        throw new Error("Invalid merchant document path.");
      }

      await fs.rm(absolutePath, { force: true });
    }),
  );
};
