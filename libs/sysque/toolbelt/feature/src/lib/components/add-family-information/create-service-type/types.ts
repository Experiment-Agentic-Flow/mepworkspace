/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface CreateServiceTypeDialogConfig {
  serviceTypeName: string;
  serviceTypes: string[];
  apply: () => void;
  close: () => void;
}
