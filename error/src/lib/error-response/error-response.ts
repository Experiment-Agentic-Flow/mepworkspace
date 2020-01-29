/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface ErrorResponse {
  name?: string;
  message?: string;
  error?: any | null;
  ok?: boolean;
  status?: number;
  statusText?: string;
  url?: string;
  headers?: any;
}
