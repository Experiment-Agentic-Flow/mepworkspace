/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class DockableDrawingObject {
  systemSelected!: string;
  categorySelected!: string;
  itemName!: string;
  itemType?: string;
  optionSelected?: string;
  sizeSelected?: string;
  isProcessOnlyFitting?: boolean;
  isSysQueConnectOn?: boolean;
  isHangerNeeded?: boolean;
  isCutIn?: boolean;
}
