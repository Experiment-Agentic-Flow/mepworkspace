import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';

export class ItemManagerHelper {
  constructor() {
    this.ItemManagerPage = new ItemManagerPage();
  }

  ItemManagerPage: ItemManagerPage;

  public async DisplayAddNewFolderModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await this.ItemManagerPage.ClickAddNewFolderButton();
  }

  public async DisplayAddNewItemListModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await this.ItemManagerPage.ClickAddNewItemListButton();
  }

  public async DisplayAddNewTakeoffListModal() {
    await this.ItemManagerPage.ClickAddNewTakeoffListButton();
    await this.ItemManagerPage.ClickAddNewButtonOldId();
  }
}
