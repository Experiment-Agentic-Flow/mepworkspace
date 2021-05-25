import { browser, by, ElementFinder } from 'protractor/built';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { CreateEstimatePage, CreateEstimateDataModel } from '../../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ResultType } from '../../enums/result-type';
import { StateHandler } from '../../handlers/state-handler';
import { NavigationHelper } from '../../helpers/common/navigation.helper';
import { EstimateValidation } from '../../validation/estimates/estimate.validation';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';
import { EstimateTakeoffPage } from '../../../page-models/estimates/takeoff/estimate-takeoff.page';

export class EstimatesHelper {
  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.EstimatesPage = new EstimatesPage();
    this.EstimateValidation = new EstimateValidation();
    this.NavigationHelper = new NavigationHelper();
    this.bowserWaitHelper = new BrowserWaitHelper();
    this.EstimateTakeoffPage = new EstimateTakeoffPage();
  }

  CreateEstimatePage: CreateEstimatePage;
  EstimatesPage: EstimatesPage;
  EstimateValidation: EstimateValidation;
  NavigationHelper: NavigationHelper;
  bowserWaitHelper = new BrowserWaitHelper();
  EstimateTakeoffPage = new EstimateTakeoffPage();

  EstimateCardElement(estimateName): ElementFinder { return browser.element(by.css('[data-test="estimate-name:' + estimateName + '"]')); }

  public async CreateEstimateTest(
    isFirst: boolean,
    estimate: Estimate,
    resultType: ResultType,
    field?: string,
    value?: any
  ) {
    isFirst ? await this.CreateFirstEstimate(estimate) : await this.CreateSubsequentEstimate(estimate);
    await this.ValidateEstimateTest(estimate, resultType, field, value);
    if (resultType === ResultType.ValidParameters) {
      await this.DeleteEstimate(estimate.EstimateName.trim());
    }
  }

  public async CreateFirstEstimate(estimate: Estimate, company?: string) {
    await this.EstimatesPage.ClickCreateYourFirstEstimateButton();
    await browser.sleep(3000);
    await this.CreateEstimate(estimate, company);
    await browser.sleep(3000);
  }

  public async CreateSubsequentEstimate(estimate: Estimate) {
    await this.EstimatesPage.ClickCreateEstimateButton();
    await this.CreateEstimate(estimate);
  }

  public async CreateEstimate(estimate: Estimate, company?: string) {
    await this.CreateEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName);
    await browser.sleep(3000);
    await this.CreateEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId);
    await browser.sleep(3000);

    switch (company) {
      case CompanySettingsResources.SwitzerlandCompanyMechanical:
      case CompanySettingsResources.SwitzerlandCompanyElectrical:
        await this.CreateEstimatePage.ClickContentLanguageDropdown();
        await browser.sleep(3000);
        await this.CreateEstimatePage.ClickGermanContentLanguage();
        break;
      default:
        break;
    }
    await browser.sleep(3000);
    await this.CreateEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate);
    await browser.sleep(3000);

    switch (company) {
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
      case CompanySettingsResources.SwitzerlandCompanyMechanical:
      case CompanySettingsResources.SwitzerlandCompanyElectrical:
        break;
      default:
        // Added company as optional param so as to not break other tests
        // so US Mech, US Elec, CA Mech and CA Elec do not pass it
        await this.CreateEstimatePage.ClickDropDownArrowForLaborUnits();
        await browser.sleep(3000);
        await this.CreateEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
        await browser.sleep(3000);
        await this.CreateEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
        break;
    }
    await browser.sleep(3000);

    await this.CreateEstimatePage.ClickCreateEstimateButton();
    await browser.sleep(3000);
  }

  public async DeleteAllEstimates() {
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    await browser.sleep(3000);
    const countOfEstimates = await this.EstimatesPage.CountOfElipsisIcon();
    
    await browser.sleep(3000);

    for (let i = 0; i < (await countOfEstimates); i++) {
      await this.EstimatesPage.ClickElipsisIcon();
      await browser.sleep(3000);
      await this.EstimatesPage.ClickDeleteButton();
      await browser.sleep(3000);
      await this.EstimatesPage.ClickAreYouSureDeleteButton();
      await browser.sleep(3000);
    }
  }

  public async DeleteEstimate(estimateName: string) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await this.EstimatesPage.ClickElipsisIcon();
    await this.EstimatesPage.ClickDeleteButton();
    await this.EstimatesPage.ClickAreYouSureDeleteButton();
  }

  public async EditEstimate(estimate: Estimate) {
    await this.CreateEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName, true);
    await browser.sleep(3000);
    await this.CreateEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId, true);
    await browser.sleep(3000);
    await this.CreateEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate, true);
    await browser.sleep(3000);
    await this.CreateEstimatePage.ClickDropDownArrowForLaborUnits();
    await browser.sleep(3000);
    await this.CreateEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
    await browser.sleep(3000);
    await this.CreateEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
    await browser.sleep(3000);
    await this.CreateEstimatePage.ClickCreateEstimateButton();
    await browser.sleep(3000);
  }

  public async EditEstimateTest(estimate: Estimate, resultType: ResultType, field?: string, value?: string) {
    await this.EditEstimate(estimate);
    await browser.sleep(3000);
    await this.ValidateEstimateTest(estimate, resultType, field, value);
  }

  public async InitializeEstimate() {
    await browser.sleep(5000);
    const estimate = new Estimate();
    estimate.Industry = await new StateHandler().GetCompanySettingsPropertyValue('industry').then(function (x) {
      return x;
    });
    return estimate;
  }

  public async ResetEstimate(newEstimate: Estimate, originalEstimate: Estimate) {
    await this.NavigationHelper.EditEstimate(newEstimate.EstimateName);
    await this.EditEstimate(originalEstimate);
  }

  private async ValidateEstimateTest(estimate: Estimate, resultType: ResultType, field?: string, value?: any) {
    switch (resultType) {
      case ResultType.BidDateMaxRange:
        await this.EstimateValidation.BidDateMaxRangeError();
        break;
      case ResultType.BidDateMinRange:
        await this.EstimateValidation.BidDateMinRangeError();
        break;
      case ResultType.DuplicateValue:
        await this.EstimateValidation.DuplicateValueError(field);
        break;
      case ResultType.ExceedsMaxLength:
        await this.EstimateValidation.ExceedsMaxLengthError(field, value);
        break;
      case ResultType.InvalidDateFormat:
        await this.EstimateValidation.InvalidDateFormatError(value);
        break;
      case ResultType.IsRequired:
        await this.EstimateValidation.IsRequiredError(field);
        break;
      default:
        value === 0
          ? await this.EstimateValidation.Estimate(estimate)
          : await this.EstimateValidation.Estimate(estimate, value);
        break;
    }
  }

  async createNewEstimate(estimate: CreateEstimateDataModel): Promise<void> {
    await this.EstimatesPage.ClickCreateEstimateButton();

    await this.CreateEstimatePage.EnterValueInEstimateNameTextbox(estimate.estimateName);
    await this.CreateEstimatePage.EnterValueInEstimateIdTextbox(estimate.estimateId);
    if (estimate.contentLanguage) {
      await this.CreateEstimatePage.selectContentLanguage(estimate.contentLanguage);
    }
    
    // Please let Rich Olson know why this was commented out - I have tests that need it
   // await this.CreateEstimatePage.EnterValueInBidDateCombobox(estimate.bidDateTime);

    if (estimate.laborUnits) {
      await this.CreateEstimatePage.ClickDropDownArrowForLaborUnits();
      await this.CreateEstimatePage.selectLaborUnit(estimate.laborUnits);
    }
    if (estimate.measurementUnits) {
      await this.CreateEstimatePage.SelectMeasurementUnitsRadioButton(estimate.measurementUnits);
    }

    await new CreateEstimatePage().ClickCreateEstimateButton();
    await browser.sleep(2500);
  }

  async ClickOnEstimate(estimateName: string) {
    await this.EstimateCardElement(estimateName).click();
    await (new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.EstimateTakeoffPage.nextSummaryButton), 120000);
  }
} // end EstimatesHelper
