import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

export var _itemManagerPage: ItemManagerPage = new ItemManagerPage();
export var _modalPage: ModalPage = new ModalPage();

export class ItemManagerHelper {
  public async DisplayAddNewFolderModal(): Promise<any> {
    await _itemManagerPage.ClickAddNewButton();
    await _itemManagerPage.ClickAddNewFolderButton();
  }

  public async DisplayAddNewItemListModal(): Promise<any> {
    await _itemManagerPage.ClickAddNewButton();
    await _itemManagerPage.ClickAddNewItemListButton();
  }

  public async DisplayAddNewTakeoffListModal(): Promise<any> {
    await _itemManagerPage.ClickAddNewTakeoffListButton();
    await _itemManagerPage.ClickAddNewButtonOldId();
  }
}
