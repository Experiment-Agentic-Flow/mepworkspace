import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { ItemManagerHelper } from './item-manager.helper';

export var _itemManagerPage: ItemManagerPage = new ItemManagerPage();
export var _itemManagerHelper: ItemManagerHelper = new ItemManagerHelper();
export var _modalPage: ModalPage = new ModalPage();

export class ModalHelper {
  public async AddNewFolder(name: string): Promise<any> {
    await this.AddNewItem(name);
  }

  public async AddNewItem(name): Promise<any> {
    await _modalPage.EnterNameInTextbox(name);
    await _modalPage.ClickModalSubmitButton();
  }

  public async AddNewItemList(name): Promise<any> {
    await this.AddNewItem(name);
  }

  public async AddNewTakeoffList(name): Promise<any> {
    await this.AddNewItem(name);
  }

  public async DisplayAddNewTakeoffListDuplicateError(name): Promise<any> {
    await this.AddNewTakeoffList(name);
    await _itemManagerPage.WaitForEditNameButtonToBeClickable();
    await _itemManagerHelper.DisplayAddNewTakeoffListModal();
    await _modalPage.EnterNameInTextboxAndRemoveFocus(name);
  }
}
