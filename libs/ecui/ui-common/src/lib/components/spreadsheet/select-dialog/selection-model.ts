export class selectionInfo {
  sourceId: string;
  selectedId: string;
  applyForAll = false;
}

export class SourceInfo {
  sourceId: string;
  sourceName: string;
  sourceItemCode: string;
  sourceItemDescription: string;
  itemsSourceList: {dropdownName: string, dropdownList: Array<any>}[];
}