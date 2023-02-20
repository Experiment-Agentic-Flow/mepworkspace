export interface ExcelExportOptions {
  allowExportSelectedData?: boolean;
  enabled?: boolean;
  texts?: { exportAll?: string; exportSelectedRows?: string; exportTo?: string };
}
