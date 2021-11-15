/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export interface FileResponse {
  itemCount: number;
  missingCount: number;
  requestCount: number;
  items: FileItem[];
}

export interface FileItem {
  identifier: string;
  item: {
    downloadUrl: string;
    fileId: string;
    filePath: string;
    md5: string;
    size: number;
  };
}
