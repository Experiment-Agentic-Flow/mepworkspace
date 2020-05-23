import { HeaderPage } from 'apps/hcui-e2e/page-models/common/header.page';
import { MenuPage } from 'apps/hcui-e2e/page-models/common/menu.page';
import { CreateEstimatePage } from 'apps/hcui-e2e/page-models/estimates/create-estimate.page';
import { EstimatesPage } from 'apps/hcui-e2e/page-models/estimates/estimates.page';

export var _estimatesPage: EstimatesPage = new EstimatesPage();
export var _createEstimatePage: CreateEstimatePage = new CreateEstimatePage();
export var _headerPage: HeaderPage = new HeaderPage();
export var _menuPage: MenuPage = new MenuPage();

export class EstimatesHelper {
  constructor(todaysDateTime?: string) {
    EstimatesHelper.todaysDateTime = todaysDateTime;
    EstimatesHelper.todaysDateTime = new Date().toLocaleString();
    EstimatesHelper.estimateName = EstimatesHelper.jobNameUsedForTests + ': ' + EstimatesHelper.todaysDateTime;
  }

  static estimateName: string;
  static jobNameUsedForTests = 'Automation Estimate';
  static todaysDateTime: string;

  public async CreateEstimate(): Promise<any> {
    await _createEstimatePage.ClickCreateEstimateButton();
    await this.HelperForCreatingEstimate(EstimatesHelper.estimateName);
  }

  public async DeleteAllAuotmationEstimates(): Promise<any> {
    await _estimatesPage.EnterValueInFilterEstimatesTextbox('Automation Estimate');
    const allEstimatesNamesFound = await _estimatesPage.ReturnAllDrawingNames();
    for (let i = 0; i < allEstimatesNamesFound.length; i++) {
      await _estimatesPage.ClickElipsisIcon();
      await _estimatesPage.ClickDeleteButton();
      await _estimatesPage.ClickAreYouSureDeleteButton();
    }
  }

  public async DeleteEstimate(): Promise<any> {
    await this.SharedStepsForDuplicateDeleteEditEstimate();
    await _estimatesPage.ClickDeleteButton();
    await _estimatesPage.ClickAreYouSureDeleteButton();
  }

  public async EditEstimate(): Promise<any> {
    await this.SharedStepsForDuplicateDeleteEditEstimate();
    await _estimatesPage.ClickEditButton();
    await _createEstimatePage.EnterNameInEstimateNameTextbox(EstimatesHelper.estimateName + ' Edited Name');
    await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  }

  public async FilterEstimateAndReturnCount(estimateName): Promise<any> {
    await _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    return await _estimatesPage.ReturnCountOfAllDrawingNames();
  }

  public async FindCompanyName(): Promise<any> {
    await _headerPage.ClickUserSettings();
  }

  public async FindUserName(): Promise<any> {
    await _headerPage.ClickUserSettings();
  }

  private async HelperForCreatingEstimate(estimateName): Promise<any> {
    await _createEstimatePage.EnterNameInEstimateNameTextbox(estimateName);
    await _createEstimatePage.ClickUsCustomaryUnitsRadioButton();
    await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  }

  private async SharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {
    await this.CreateEstimate();
    await _menuPage.ClickBackToEstimatesLink();
    await _estimatesPage.EnterValueInFilterEstimatesTextbox(EstimatesHelper.estimateName);
    await _estimatesPage.ClickElipsisIcon();
  }
} // end EstimateHelper
