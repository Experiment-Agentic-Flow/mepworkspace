import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

export var _modalPage: ModalPage = new ModalPage();

export class ModalValidation {
  public async IsAddNewFolderModalComplete() {
    try {
      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.Folder);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsAddNewItemListModalComplete() {
    try {
      expect(await _modalPage.IsNewItemListModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.ItemList);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsAddNewTakeoffListModalComplete() {
    try {
      expect(await _modalPage.IsNewTakeoffListModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.TakeoffList);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsDuplicateNameErrorPresent(isError: boolean) {
    try {
      expect(await _modalPage.IsDuplicateNameErrorDisplayed()).toEqual(isError);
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
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  private async IsAddNewModalComplete(value) {
    try {
      expect(await _modalPage.GetTitleText()).toEqual(ItemManagerResources.ModalTitle.replace('{param1}', value));
      expect(await _modalPage.GetSubTitleText()).toEqual(ItemManagerResources.ModalLabel.replace('{param1}', value));
      expect(await _modalPage.GetTextboxPlaceholder()).toEqual(
        ItemManagerResources.ModalLabel.replace('{param1}', value)
      );
      expect(await _modalPage.GetCancelButtonText()).toEqual(CommonResources.Cancel);
      expect(await _modalPage.GetSubmitButtonText()).toEqual(
        ItemManagerResources.ModalSubmitButton.replace('{param1}', value)
      );
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }
}
