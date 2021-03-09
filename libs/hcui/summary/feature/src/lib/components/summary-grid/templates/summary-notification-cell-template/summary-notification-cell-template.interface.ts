import { MEPCellNotificationOptions } from '@hcworkspace/hcui/shared/ui';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

export interface ISummaryNotificationCellTemplate {
  templateName: string;
  notificationOption: MEPCellNotificationOptions;
  showNotification: (cell: { data?: any; column?: dxDataGridColumn }) => boolean;
}
