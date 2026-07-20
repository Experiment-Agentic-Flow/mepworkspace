export interface IPrintExportFunctors {
  itemExcludedFunc: (dataItem: any) => boolean;
  beforePrintFunc: (dataItem: any) => void;
  afterPrintFunc: (dataItem: any) => void;
}
