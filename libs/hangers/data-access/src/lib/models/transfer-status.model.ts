/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class TransferStatus {
  public status: string;
  public returnCode: string; // Succeeded, Canceled, Failed, InProgress
}

export class ReturnCodes {
  public static readonly Succeeded = 'SUCCEEDED';
  public static readonly Canceled = 'CANCELED';
  public static readonly Failed = 'FAILED';
  public static readonly InProgress = 'IN_PROGRESS';
}
