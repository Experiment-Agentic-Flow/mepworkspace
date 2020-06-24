import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { ItemManagerHelper } from './item-manager.helper';

export class ModalHelper {
  constructor() {
    this.ModalPage = new ModalPage();
  }

  ModalPage: ModalPage;

  public async AddNewFolder(name: string) {
    await this.AddNewItem(name);
  }

  public async AddNewItem(name: string) {
    await this.ModalPage.EnterValueInTextbox(name);
    await this.ModalPage.ClickSubmitButton();
  }

  public async AddNewItemList(name: string) {
    await this.AddNewItem(name);
  }

  public async AddNewTakeoffList(name: string) {
    await this.AddNewItem(name);
  }

  public async DisplayAddNewTakeoffListDuplicateError(name: string) {
    await this.AddNewTakeoffList(name);
    await new ItemManagerPage().WaitForEditNameButtonToBeClickable();
    await new ItemManagerHelper().DisplayAddNewTakeoffListModal();
    await this.ModalPage.EnterValueInTextboxAndRemoveFocus(name);
  }
}
