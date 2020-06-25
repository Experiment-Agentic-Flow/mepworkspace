import { browser } from 'protractor/built';
import { CompanySettings } from '../../../../../common/data-setup/company-settings/company-settings';
import { Estimate } from '../../../../../common/data-setup/estimates/estimate';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { CompanySettingsHelper } from '../../../company-settings/company-settings.helper';
import { EstimatesHelper } from '../../estimates.helper';
import { SystemsValidation } from '../../../../validation/estimates/estimate-setup/systems/systems.validation';

export class SystemsHelper {
  constructor() {
    this.EstimatesHelper = new EstimatesHelper();
  }

  EstimatesHelper: EstimatesHelper;

  public async EstimateSetupForNewSystem(region: string, industry: string, estimate: Estimate) {
    const companySettings = new CompanySettings(region, industry);
    await new CompanySettingsHelper().SetCompanySettings(companySettings);
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await new NavigationHelper().DirectlyTo(PagesResources.EstimateSetup + PagesResources.Systems);
    await new SystemsPage().ClickAddNewSystemButton();
    await browser.sleep(15000);
  };
} // end SystemsHelper
