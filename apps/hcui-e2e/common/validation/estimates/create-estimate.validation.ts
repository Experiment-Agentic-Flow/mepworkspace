import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';

export class CreateEstimateValidation {
  CreateEstimatePage: CreateEstimatePage;

  constructor(){
    this.CreateEstimatePage = new CreateEstimatePage();
  }

  public async IsCreateEstimateWindowComplete() {
    // try {
    //   expect(await this.CreateEstimatePage.IsCreateEstimateTitleDisplayed()).toBe(true);
    //   expect(await this.CreateEstimatePage.GetTitleText()).toBe(ItemManagerResources.ModalTitle.replace('{param1}', value));
    //   expect(await _modalPage.GetSubTitleText()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
    //   expect(await _modalPage.GetTextboxPlaceholder()).toBe(ItemManagerResources.ModalLabel.replace('{param1}', value));
    //   expect(await _modalPage.GetCancelButtonText()).toBe(CommonResources.Cancel);
    //   expect(await _modalPage.GetSubmitButtonText()).toBe(
    //     ItemManagerResources.ModalSubmitButton.replace('{param1}', value)
    //   );
    //   return true;
    // } catch (error) {
    //   return false;
    // }
  }
}
