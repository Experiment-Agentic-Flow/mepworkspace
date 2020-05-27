import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { ModalPage, _eventHandler } from '../../../page-models/item-manager/modal.page';
import { promise } from 'protractor';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';

export var _createEstimatePage: CreateEstimatePage = new CreateEstimatePage();

export class CreateEstimateValidation {
  public async IsCreateEstimateWindowComplete() {
    try {
      expect(await _createEstimatePage.IsCreateEstimateTitleDisplayed()).toBe(true);
      expect(await _createEstimatePage.GetTitleText()).toBe(ItemManagerResources.ModalTitle.replace('{param1}', value));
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
