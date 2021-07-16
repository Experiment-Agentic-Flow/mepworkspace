import { browser, by, element, protractor } from 'protractor/built'
import { CreateEstimatePage } from '../page-models/createEstimate.page';
import { Estimate } from '../common/estimates/estimate';
import * as CompanySettingsResources from '../resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../resources/pages/pages.resources.json';

export class CreateEstimateHelper {
    
    constructor() {
        this.CreateEstimatePage = new CreateEstimatePage()
      }
    
      CreateEstimatePage: CreateEstimatePage;

      public async createEstimate(estimate: Estimate, company?: string) {
        await this.CreateEstimatePage.enterValueInEstimateNameTextbox(estimate.EstimateName);
        await browser.sleep(3000);
        await this.CreateEstimatePage.enterValueInEstimateIdTextbox(estimate.EstimateId);
        await browser.sleep(3000);
    
        switch (company) {
          case CompanySettingsResources.CHMech:
          case CompanySettingsResources.CHElec:
            await this.CreateEstimatePage.clickContentLanguageDropdown();
            await browser.sleep(3000);
            await this.CreateEstimatePage.clickGermanContentLanguage();
            break;
          default:
            break;
        }
        await browser.sleep(3000);
        await this.CreateEstimatePage.enterValueInBidDateCombobox(estimate.BidDate);
        await browser.sleep(3000);
    
        switch (company) {
          case CompanySettingsResources.UKMech:
          case CompanySettingsResources.UKElec:
          case CompanySettingsResources.CHMech:
          case CompanySettingsResources.CHElec:
            break;
          default:
            // Added company as optional param so as to not break other tests
            // so US Mech, US Elec, CA Mech and CA Elec do not pass it
            await this.CreateEstimatePage.clickDropDownArrowForLaborUnits();
            await browser.sleep(3000);
            await this.CreateEstimatePage.selectValueFromLaborUnitsCombobox(estimate.LaborUnits);
            await browser.sleep(3000);
            await this.CreateEstimatePage.selectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
            break;
        }
        await browser.sleep(3000);
    
        await this.CreateEstimatePage.clickCreateEstimateButton();
        await browser.sleep(3000);
      }
    
}; //end CreateEstimateHelper