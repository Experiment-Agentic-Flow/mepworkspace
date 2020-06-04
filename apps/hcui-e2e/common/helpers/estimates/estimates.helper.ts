import { Guid } from 'guid-typescript';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { MenuPage } from '../../../page-models/common/menu.page';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { NavigationHelper } from '../../helpers/common/navigation.helper';

export var _estimatesPage: EstimatesPage = new EstimatesPage();
export var _createEstimatePage: CreateEstimatePage = new CreateEstimatePage();
export var _headerPage: HeaderPage = new HeaderPage();
export var _menuPage: MenuPage = new MenuPage();
export var _navigationHelper: NavigationHelper = new NavigationHelper();
export var _bidDate = new Date().toLocaleString();

export class EstimatesHelper {
  // constructor(todaysDateTime?: string) {
  //   EstimatesHelper.todaysDateTime = todaysDateTime;
  //   EstimatesHelper.todaysDateTime = new Date().toLocaleString();
  //   EstimatesHelper.estimateName = EstimatesHelper.jobNameUsedForTests + ': ' + EstimatesHelper.todaysDateTime;
  // }

  // static estimateName: string;
  // static jobNameUsedForTests = 'Automation Estimate';
  // static todaysDateTime: string;

  // public async CreateEstimate(): Promise<any> {
  //   await _createEstimatePage.ClickCreateEstimateButton();
  //   await this.HelperForCreatingEstimate(EstimatesHelper.estimateName);
  // }

  public async CreateEstimate(estimate: Estimate): Promise<any> {
    await _createEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName);
    await _createEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId);
    await _createEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate);
    await _createEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
    await _createEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
    await _createEstimatePage.ClickCreateEstimateButton();
  }

  public async DeleteEstimate(estimateName: string): Promise<any> {
    await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    await _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await _estimatesPage.ClickElipsisIcon();
    await _estimatesPage.ClickDeleteButton();
    await _estimatesPage.ClickAreYouSureDeleteButton();
  }

  public async EditEstimate(estimate) {
    await _createEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName, true);
    await _createEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId, true);
    await _createEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate, true);
    await _createEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
    await _createEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
    await _createEstimatePage.ClickCreateEstimateButton();
  }

  // public async DeleteAllAuotmationEstimates(): Promise<any> {
  //     await _estimatesPage.EnterValueInFilterEstimatesTextbox('Automation Estimate');
  //     const allEstimatesNamesFound = await _estimatesPage.ReturnAllDrawingNames();
  //     for (let i = 0; i < allEstimatesNamesFound.length; i++) {
  //       await _estimatesPage.ClickElipsisIcon();
  //       await _estimatesPage.ClickDeleteButton();
  //       await _estimatesPage.ClickAreYouSureDeleteButton();
  //     }
  //   }

  //   public async DeleteEstimate(): Promise<any> {
  //     await this.SharedStepsForDuplicateDeleteEditEstimate();
  //     await _estimatesPage.ClickDeleteButton();
  //     await _estimatesPage.ClickAreYouSureDeleteButton();
  //   }

  // public async EditEstimate(): Promise<any> {
  //   await this.SharedStepsForDuplicateDeleteEditEstimate();
  //   await _estimatesPage.ClickEditButton();
  //   await _createEstimatePage.EnterValueInEstimateNameTextbox(EstimatesHelper.estimateName + ' Edited Name');
  //   await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  // }

  // public async FilterEstimateAndReturnCount(estimateName): Promise<any> {
  //   await _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
  //   return await _estimatesPage.ReturnCountOfAllDrawingNames();
  // }

  // public async FindCompanyName(): Promise<any> {
  //   await _headerPage.ClickUserSettings();
  // }

  // public async FindUserName(): Promise<any> {
  //   await _headerPage.ClickUserSettings();
  // }

  // private async HelperForCreatingEstimate(estimateName): Promise<any> {
  //   await _createEstimatePage.EnterValueInEstimateNameTextbox(estimateName);
  //   await _createEstimatePage.ClickUsCustomaryUnitsRadioButton();
  //   await _createEstimatePage.ClickCreateEstimateButtonOnPopup();
  // }

  // private async SharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {
  //   await this.CreateEstimate();
  //   await _menuPage.ClickBackToEstimatesLink();
  //   await _estimatesPage.EnterValueInFilterEstimatesTextbox(EstimatesHelper.estimateName);
  //   await _estimatesPage.ClickElipsisIcon();
  // }

  public async InitializeEstimate(value) {
    let estimate = new Estimate(value);
    estimate.EstimateName = Guid.create().toString();
    estimate.EstimateId = Guid.create().toString();
    return estimate;
  }
} // end EstimateHelper
