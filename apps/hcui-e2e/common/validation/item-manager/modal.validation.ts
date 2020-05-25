import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { ModalPage, _eventHandler } from '../../../page-models/item-manager/modal.page';
import { promise } from 'protractor';

export var _modalPage: ModalPage = new ModalPage();

export class ModalValidation {
  public async IsAddNewFolderModalComplete() {
    try {
      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.Folder)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async IsAddNewItemListModalComplete() {
    try {
      expect(await _modalPage.IsNewItemListModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.ItemList)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async IsAddNewTakeoffListModalComplete() {
    try {
      expect(await _modalPage.IsNewTakeoffListModalDisplayed()).toBe(true);
      expect(await this.IsAddNewModalComplete(ItemManagerResources.TakeoffList)).toBe(true);
      return true;
    } catch (error) {
      return false;
    }
  }

  public async IsDuplicateNameErrorPresent(isError: boolean) {
    try {
      expect(await _modalPage.IsDuplicateNameErrorDisplayed()).toBe(isError);
      if (isError) {
        expect(await _modalPage.GetDuplicateNameErrorText()).toBe(
          ItemManagerResources.DuplicateNameError.replace('{param1}', ItemManagerResources.Takeoff).replace(
            '{param2}',
            ItemManagerResources.ListLower
          )
        );
        expect(await _modalPage.IsSubmitButtonEnabled()).toBe(false);
      } else {
        expect(await _modalPage.IsSubmitButtonEnabled()).toBe(true);
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  private async IsAddNewModalComplete(value) {
    try {
      expect(await _modalPage.GetTitleText()).toBe(ItemManagerResources.ModalTitle.replace('{param1}', value));
      expect(await _modalPage.GetSubTitleText()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
      expect(await _modalPage.GetTextboxPlaceholder()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
      expect(await _modalPage.GetCancelButtonText()).toBe(CommonResources.Cancel);
      expect(await _modalPage.GetSubmitButtonText()).toBe(
        ItemManagerResources.ModalSubmitButton.replace('{param1}', value)
      );
      return true;
    } catch (error) {
      return false;
    }
  }
}
