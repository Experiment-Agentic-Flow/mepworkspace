/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";

/**
 * Restricts an auth artifact to owner read/write (0o600) when supported.
 * Best-effort on Windows where chmod may not apply POSIX semantics.
 */
export function restrictAuthFilePermissions(filePath: string): void {
  try {
    fs.chmodSync(filePath, 0o600);
  } catch {
    // Non-fatal — local Windows dev may not honour POSIX modes.
  }
}
