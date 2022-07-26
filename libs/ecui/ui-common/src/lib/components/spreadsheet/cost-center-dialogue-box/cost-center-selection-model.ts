export class selectionInfo {
  sourceId: string;
  selectedId: string;
  applyForAll = false;
}

export class SourceInfo {
  sourceId: string;
  sourceName: string;
  itemsSourceList: {dropdownName: string, dropdownList: Array<any>}[];
  estimateItemDetails: { code: string, description: string };
}