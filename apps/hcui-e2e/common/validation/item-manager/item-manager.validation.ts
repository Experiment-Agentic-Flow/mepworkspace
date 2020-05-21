import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

export var _modalPage: ModalPage = new ModalPage();

export class ItemManagerValidation {
  public async IsAddNewFolderModalComplete(): Promise<boolean> {
    try {
      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.Folder)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async IsAddNewItemListModalComplete(): Promise<boolean> {
    try {
      expect(await _modalPage.IsNewItemListModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.ItemList)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async IsAddNewTakeoffListModalComplete(): Promise<boolean> {
    try {
      expect(await _modalPage.IsNewTakeoffListModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.TakeoffList)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  private async IsAddNewModalComplete(value): Promise<boolean> {
    try {
      expect(await _modalPage.GetModalTitle()).toBe(ItemManagerResources.ModalTitle.replace('{param1}', value));
      expect(await _modalPage.GetModalLabel()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
      expect(await _modalPage.GetModalTextbox()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
      expect(await _modalPage.GetModalCancelButton()).toBe(CommonResources.Cancel);
      expect(await _modalPage.GetModalSubmitButton()).toBe(
        ItemManagerResources.ModalSubmitButton.replace('{param1}', value)
      );
      return true;
    } catch (error) {
      return false;
    }
  }
}
