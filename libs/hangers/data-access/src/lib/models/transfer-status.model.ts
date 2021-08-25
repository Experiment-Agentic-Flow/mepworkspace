/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class TransferStatus {
  public status: string;
  public returnCode: string; // Succeeded, Canceled, Failed, InProgress
}

export class ReturnCodes {
  public static readonly Succeeded = 'Succeeded';
  public static readonly Canceled = 'Canceled';
  public static readonly Failed = 'Failed';
  public static readonly InProgress = 'InProgress';
}
