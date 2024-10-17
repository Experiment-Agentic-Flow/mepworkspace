/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysqueNumberBoxVM } from '../../../../../shared/ui/src/lib/models/sysque-number-box-vm';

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
  cableTrayNumberText?: SysqueNumberBoxVM[] = [];
  projectName?: string;
  panelName?: string;
  circuits?: string;
  wireFillSpec?: string;
  takeOffLength?: string;
}
