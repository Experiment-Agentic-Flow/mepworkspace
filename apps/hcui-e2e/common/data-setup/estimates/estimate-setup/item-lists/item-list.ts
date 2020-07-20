export class ItemList {
  constructor(itemList?: ItemList) {
    if (itemList != null) {
      this.Name = itemList.Name;
    }
  }

  Name: string;
}
