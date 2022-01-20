import { browser } from 'protractor/built';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { CreateEstimateDataModel, CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { ProjectsPage } from '../../../page-models/estimates/projects.page';
import { EstimateTakeoffPage } from '../../../page-models/estimates/takeoff/estimate-takeoff.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ResultType } from '../../enums/result-type';
import { StateHandler } from '../../handlers/state-handler';
import { NavigationHelper } from '../../helpers/common/navigation.helper';
import { ProjectsHelper } from '../../helpers/estimates/projects.helper';
import { EstimateValidation } from '../../validation/estimates/estimate.validation';

export class EstimatesHelper {
  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.EstimatesPage = new EstimatesPage();
    this.EstimateValidation = new EstimateValidation();
    this.NavigationHelper = new NavigationHelper();
    this.bowserWaitHelper = new BrowserWaitHelper();
    this.EstimateTakeoffPage = new EstimateTakeoffPage();
    this.ProjectsHelper = new ProjectsHelper();
    this.ProjectsPage = new ProjectsPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
  }

  CreateEstimatePage: CreateEstimatePage;
  EstimatesPage: EstimatesPage;
  EstimateValidation: EstimateValidation;
  NavigationHelper: NavigationHelper;
  bowserWaitHelper = new BrowserWaitHelper();
  EstimateTakeoffPage = new EstimateTakeoffPage();
  ProjectsHelper: ProjectsHelper;
  ProjectsPage: ProjectsPage;
  LeftHandMenuPage: LeftHandMenuPage;

  public async CreateEstimateTest(
    isFirst: boolean,
    estimate: Estimate,
    resultType: ResultType,
    field?: string,
    value?: any,
    emptyStringTest?: string
  ) {
    isFirst ? await this.CreateFirstEstimate(estimate) : await this.CreateSubsequentEstimate(estimate);
    await browser.sleep(1000);
    await this.ValidateEstimateTest(estimate, resultType, field, value);
    await browser.sleep(1000);
    if (emptyStringTest !== 'empty string test') {
      await this.ProjectsHelper.DeleteAllProjects();
    }
    await browser.sleep(5000);
  }

  public async CreateFirstEstimate(estimate: Estimate, company?: string, language?) {
    await this.ProjectsHelper.CreateProject('Test Project');
    await browser.sleep(8000);
    await this.EstimatesPage.ClickCreateEstimateButton();
    await browser.sleep(1500);
    await this.CreateEstimate(estimate, company, language);
    await browser.sleep(1500);
  }

  public async CreateSubsequentEstimate(estimate: Estimate) {
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
    await this.ProjectsPage.DoubleClickFirstProject();
    await browser.sleep(1500);
    await this.EstimatesPage.ClickCreateEstimateButton();
    await browser.sleep(1500);
    await this.CreateEstimate(estimate);
    await browser.sleep(1500);
  }

  public async CreateEstimate(estimate: Estimate, company?: string, language?) {
    await this.CreateEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName);
    await browser.sleep(1500);
    await this.CreateEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId);
    await browser.sleep(1500);

    switch (company) {
      case CompanySettingsResources.CHMech:
      case CompanySettingsResources.CHElec:
        await this.CreateEstimatePage.ClickContentLanguageDropdown();
        await browser.sleep(1500);
        if (language === 'German') {
          await this.CreateEstimatePage.ClickGermanContentLanguage();
          await browser.sleep(1500);
        } else if (language === 'French') {
          await this.CreateEstimatePage.ClickFrenchContentLanguage();
          await browser.sleep(1500);
        } else {
          await this.CreateEstimatePage.ClickGermanContentLanguage();
          await browser.sleep(1500);
        }
        break;
      default:
        break;
    }
    await browser.sleep(1500);

    await this.CreateEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate);
    await browser.sleep(1500);

    switch (company) {
      case CompanySettingsResources.UKMech:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.CHMech:
      case CompanySettingsResources.CHElec:
        break;
      default:
        // Added company as optional param so as to not break other tests
        // so US Mech, US Elec, CA Mech and CA Elec do not pass it
        await this.CreateEstimatePage.ClickDropDownArrowForLaborUnits();
        await browser.sleep(1500);
        await this.CreateEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
        await browser.sleep(1500);
        await this.CreateEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
        await browser.sleep(1500);
        break;
    }
    await browser.sleep(1500);
    await this.CreateEstimatePage.ClickCreateButton();
    await browser.sleep(5000);
  }

  public async DeleteAllEstimates() {
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    await browser.sleep(500);
    const countOfEstimates = await this.EstimatesPage.CountOfEstimates();
    await browser.sleep(500);
    for (let i = 0; i < (await countOfEstimates); i++) {
      await this.EstimatesPage.ClickEstimateRow();
      await browser.sleep(500);
      await this.EstimatesPage.ClickDeleteButton();
      await browser.sleep(500);
      await this.EstimatesPage.ClickAreYouSureDeleteButton();
      await browser.sleep(500);
    }
  }

  public async DeleteEstimate(estimateName: string) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    await browser.sleep(500);
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await browser.sleep(500);
    await this.EstimatesPage.grid.selectRow(1);
    await browser.sleep(500);
    await this.EstimatesPage.ClickDeleteButton();
    await browser.sleep(500);
    await this.EstimatesPage.ClickAreYouSureDeleteButton();
    await browser.sleep(500);
  }

  public async EditEstimate(estimate: Estimate) {
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
    await this.ProjectsPage.DoubleClickFirstProject();
    await browser.sleep(3000);
    await this.EstimatesPage.ClickEstimateRow();
    await browser.sleep(3000);
    await this.EstimatesPage.ClickEditButton();
    await browser.sleep(3000);
    await this.CreateEstimatePage.EnterValueInEstimateNameTextbox(estimate.EstimateName, true);
    await this.CreateEstimatePage.EnterValueInEstimateIdTextbox(estimate.EstimateId, true);
    await this.CreateEstimatePage.EnterValueInBidDateCombobox(estimate.BidDate);
    await this.CreateEstimatePage.ClickDropDownArrowForLaborUnits();
    await this.CreateEstimatePage.SelectValueFromLaborUnitsCombobox(estimate.LaborUnits);
    await this.CreateEstimatePage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
    await this.CreateEstimatePage.ClickCreateButton();
  }

  public async CancelEdit() {
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
    await this.ProjectsPage.DoubleClickFirstProject();
    await browser.sleep(3000);
    await this.EstimatesPage.ClickEstimateRow();
    await browser.sleep(3000);
    await this.EstimatesPage.ClickEditButton();
    await browser.sleep(3000);
    await this.CreateEstimatePage.ClickCancelButton();
    await browser.sleep(3000);
  }

  public async EditEstimateTest(estimate: Estimate, resultType: ResultType, field?: string, value?: string) {
    await this.EditEstimate(estimate);
    await this.LeftHandMenuPage.ClickEstimatesLink();
    await browser.sleep(500);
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
        await this.LeftHandMenuPage.ClickEstimatesLink();
        await browser.sleep(1000);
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

    await new CreateEstimatePage().ClickCreateButton();
    await browser.sleep(3500);
  }

  async ClickOnEstimate(estimateName: string) {
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await browser.sleep(500);
    await this.EstimatesPage.grid.selectRow(1);
    await (new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.EstimateTakeoffPage.searchButton), 120000);
  }

  async OpenEstimate(estimateName: string) {
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await browser.sleep(500);
    await this.EstimatesPage.grid.doubleClickRow(1);
    await (new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.EstimateTakeoffPage.searchButton), 120000);
  }
} // end EstimatesHelper
