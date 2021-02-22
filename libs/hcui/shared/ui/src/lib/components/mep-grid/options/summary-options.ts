import dxDataGrid from 'devextreme/ui/data_grid';
import { format } from 'devextreme/ui/widget/ui.widget';

export interface dxSummaryOptions {
  calculateCustomSummary?: (options: {
    component?: dxDataGrid;
    name?: string;
    summaryProcess?: string;
    value?: any;
    totalValue?: any;
    groupIndex?: number;
  }) => any;
  groupItems?: Array<{
    alignByColumn?: boolean;
    column?: string;
    customizeText?: (itemInfo: { value?: string | number | Date; valueText?: string }) => string;
    displayFormat?: string;
    name?: string;
    showInColumn?: string;
    showInGroupFooter?: boolean;
    skipEmptyValues?: boolean;
    summaryType?: 'avg' | 'count' | 'custom' | 'max' | 'min' | 'sum' | string;
    valueFormat?: format;
  }>;
  recalculateWhileEditing?: boolean;
  skipEmptyValues?: boolean;
  texts?: {
    avg?: string;
    avgOtherColumn?: string;
    count?: string;
    max?: string;
    maxOtherColumn?: string;
    min?: string;
    minOtherColumn?: string;
    sum?: string;
    sumOtherColumn?: string;
  };
  totalItems?: Array<{
    alignment?: 'center' | 'left' | 'right';
    column?: string;
    cssClass?: string;
    customizeText?: (itemInfo: { value?: string | number | Date; valueText?: string }) => string;
    displayFormat?: string;
    name?: string;
    showInColumn?: string;
    skipEmptyValues?: boolean;
    summaryType?: 'avg' | 'count' | 'custom' | 'max' | 'min' | 'sum' | string;
    valueFormat?: format;
  }>;
}

export interface MEPSummaryOptions extends dxSummaryOptions {
  totalsLabelText?: string;
}

