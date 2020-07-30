import { browser } from 'protractor';
import { CompanySettings } from '../../../../../common/data-setup/company-settings/company-settings';
import { Estimate } from '../../../../../common/data-setup/estimates/estimate';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { CompanySettingsHelper } from '../../../company-settings/company-settings.helper';
import { EstimatesHelper } from '../../estimates.helper';

export class SystemsHelper {
  constructor() {
    this.EstimatesHelper = new EstimatesHelper();
    this.SystemsPage = new SystemsPage();
  }

  EstimatesHelper: EstimatesHelper;
  SystemsPage: SystemsPage;

  public async AddNewSystem(region: string, industry: string, estimate: Estimate, system: any) {
    await this.AddSystemSanitaryVent(region, industry, estimate, system);
    await this.SystemsPage.ClickAllItemListsDropdownEditorIcons(0);
    await browser.sleep(1000);
  }

  public async AddSystemSanitaryVent(region: string, industry: string, estimate: Estimate, system: any) {
    await browser.sleep(2000);
    await this.EstimateSetupForNewSystem(region, industry, estimate);
    await browser.sleep(2000);
    const countOfAllSystemsFound = await new SystemsPage().ReturnCountOfAllSystems();
    await browser.sleep(2000);
    for (let i = 0; i < countOfAllSystemsFound; i++) {
      const systemNameFound = await new SystemsPage().ReturnSpecificSystemName(i);
      if (systemNameFound === system) {
        await this.SystemsPage.ClickSpecificSystem(i);
        break;
      }
    }
    await browser.sleep(2000);
    await this.SystemsPage.ClickCreateNewSystemButton();
    await browser.sleep(2000);
  }

  public async EstimateSetupForNewSystem(region: string, industry: string, estimate: Estimate) {
    const companySettings = new CompanySettings(region, industry);
    await new CompanySettingsHelper().SetCompanySettings(companySettings);
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await new NavigationHelper().DirectlyTo(PagesResources.EstimateSetup + PagesResources.Systems);
    await this.SystemsPage.ClickAddNewSystemButton();
    await browser.sleep(1000);
  }
} // end SystemsHelper
