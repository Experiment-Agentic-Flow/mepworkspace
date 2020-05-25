import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../page-models/common/header.page';
import { MenuPage } from '../../../page-models/common/menu.page';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { Estimate } from '../../data-setup/estimates/estimate';

export var _estimatesPage: EstimatesPage = new EstimatesPage();
export var _estimatesHelper: EstimatesHelper = new EstimatesHelper();
export var _createEstimatePage: CreateEstimatePage = new CreateEstimatePage();
export var _headerPage: HeaderPage = new HeaderPage();
export var _menuPage: MenuPage = new MenuPage();

export class FirstEstimatesHelper {
  // constructor(todaysDateTime?: string) {
  //   EstimatesHelper.todaysDateTime = todaysDateTime;
  //   EstimatesHelper.todaysDateTime = new Date().toLocaleString();
  //   EstimatesHelper.estimateName = EstimatesHelper.jobNameUsedForTests + ': ' + EstimatesHelper.todaysDateTime;
  // }

  // static estimateName: string;
  // static jobNameUsedForTests = 'Automation Estimate';
  // static todaysDateTime: string;

  public async CreateFirstEstimate(estimate: Estimate): Promise<any> {
    await _estimatesPage.ClickCreateYourFirstEstimateButton();
    await _estimatesHelper.CreateEstimate(estimate);
  }

  // public async DeleteAllAuotmationEstimates(): Promise<any> {
  //   await _estimatesPage.EnterTextInfilterEstimatesTextbox('Automation Estimate');
  //   const allEstimatesNamesFound = await _estimatesPage.ReturnAllDrawingNames();
  //   for (let i = 0; i < allEstimatesNamesFound.length; i++) {
  //     await _estimatesPage.ClickElipsisIcon();
  //     await _estimatesPage.ClickDeleteButton();
  //     await _estimatesPage.ClickAreYouSureDeleteButton();
  //   }
  // }

  // public async DeleteEstimate(): Promise<any> {
  //   await this.SharedStepsForDuplicateDeleteEditEstimate();
  //   await _estimatesPage.ClickDeleteButton();
  //   await _estimatesPage.ClickAreYouSureDeleteButton();
  // }

  // public async EditEstimate(): Promise<any> {
  //   await this.SharedStepsForDuplicateDeleteEditEstimate();
  //   await _estimatesPage.ClickEditButton();
  //   await _createEstimatePage.EnterNameInEstimateNameTextbox(EstimatesHelper.estimateName + ' Edited Name');
  //   await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  // }

  // public async FilterEstimateAndReturnCount(estimateName): Promise<any> {
  //   await _estimatesPage.EnterTextInfilterEstimatesTextbox(estimateName);
  //   return await _estimatesPage.ReturnCountOfAllDrawingNames();
  // }

  // public async FindCompanyName(): Promise<any> {
  //   await _headerPage.ClickUserSettings();
  // }

  // public async FindUserName(): Promise<any> {
  //   await _headerPage.ClickUserSettings();
  // }

  // private async HelperForCreatingEstimate(estimateName): Promise<any> {
  //   await _createEstimatePage.EnterNameInEstimateNameTextbox(estimateName);
  //   await _createEstimatePage.ClickUsCustomaryUnitsRadioButton();
  //   await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  // }

  // private async SharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {
  //   await this.CreateEstimate();
  //   await _menuPage.ClickBackToEstimatesLink();
  //   await _estimatesPage.EnterTextInfilterEstimatesTextbox(EstimatesHelper.estimateName);
  //   await _estimatesPage.ClickElipsisIcon();
  // }
} // end EstimateHelper
