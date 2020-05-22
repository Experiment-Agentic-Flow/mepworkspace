import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { ItemManagerHelper } from './item-manager.helper';

export var _itemManagerPage: ItemManagerPage = new ItemManagerPage();
export var _itemManagerHelper: ItemManagerHelper = new ItemManagerHelper();
export var _modalPage: ModalPage = new ModalPage();

export class ModalHelper {
  public async AddNewFolder(name: string) {
    await this.AddNewItem(name);
  }

  public async AddNewItem(name) {
    await _modalPage.EnterValueInTextbox(name);
    await _modalPage.ClickSubmitButton();
  }

  public async AddNewItemList(name) {
    await this.AddNewItem(name);
  }

  public async AddNewTakeoffList(name) {
    await this.AddNewItem(name);
  }

  public async DisplayAddNewTakeoffListDuplicateError(name) {
    await this.AddNewTakeoffList(name);
    await _itemManagerPage.WaitForEditNameButtonToBeClickable();
    await _itemManagerHelper.DisplayAddNewTakeoffListModal();
    await _modalPage.EnterValueInTextboxAndRemoveFocus(name);
  }
}
