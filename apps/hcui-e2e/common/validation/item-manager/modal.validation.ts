import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

export class ModalValidation {
  constructor() {
    this.ModalPage = new ModalPage();
  }

  ModalPage: ModalPage;

  public async IsAddNewFolderModalComplete() {
    try {
      expect(await this.ModalPage.IsNewFolderModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.Folder);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsAddNewItemListModalComplete() {
    try {
      expect(await this.ModalPage.IsNewItemListModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.ItemList);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsAddNewTakeoffListModalComplete() {
    try {
      expect(await this.ModalPage.IsNewTakeoffListModalDisplayed()).toBe(true);
      await this.IsAddNewModalComplete(ItemManagerResources.TakeoffList);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsDuplicateNameErrorPresent(isError: boolean) {
    try {
      expect(await this.ModalPage.IsDuplicateNameErrorDisplayed()).toEqual(isError);
      if (isError) {
        expect(await this.ModalPage.GetDuplicateNameErrorText()).toBe(
          ItemManagerResources.DuplicateNameError.replace('{param1}', ItemManagerResources.Takeoff).replace(
            '{param2}',
            ItemManagerResources.ListLower
          )
        );
        expect(await this.ModalPage.IsSubmitButtonEnabled()).toBe(false);
      } else {
        expect(await this.ModalPage.IsSubmitButtonEnabled()).toBe(true);
      }
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  private async IsAddNewModalComplete(value: string) {
    try {
      expect(await this.ModalPage.GetTitleText()).toEqual(ItemManagerResources.ModalTitle.replace('{param1}', value));
      expect(await this.ModalPage.GetSubTitleText()).toEqual(
        ItemManagerResources.ModalLabel.replace('{param1}', value)
      );
      expect(await this.ModalPage.GetTextboxPlaceholder()).toEqual(
        ItemManagerResources.ModalLabel.replace('{param1}', value)
      );
      expect(await this.ModalPage.GetCancelButtonText()).toEqual(CommonResources.Cancel);
      expect(await this.ModalPage.GetSubmitButtonText()).toEqual(
        ItemManagerResources.ModalSubmitButton.replace('{param1}', value)
      );
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }
}
