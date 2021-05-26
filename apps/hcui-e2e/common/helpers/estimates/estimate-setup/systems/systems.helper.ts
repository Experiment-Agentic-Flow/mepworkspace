import { browser } from 'protractor';
import { Estimate } from '../../../../../common/data-setup/estimates/estimate';
import { DrawingsPage } from '../../../../../page-models/estimates/estimate-setup/drawings.page';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { EstimatesHelper } from '../../estimates.helper';

export class SystemsHelper {
  constructor() {
    this.EstimatesHelper = new EstimatesHelper();
    this.SystemsPage = new SystemsPage();
  }

  EstimatesHelper: EstimatesHelper;
  SystemsPage: SystemsPage;

  public async AddAnySystem(system) {
    await this.SystemsPage.ClickNextSystemsButton();
    await browser.sleep(3000);
    await this.SystemsPage.ClickAddNewSystemButton();
    await browser.sleep(3000);
    await this.SystemsPage.ClickSpecificSystem(system);
    await browser.sleep(3000);
    await this.SystemsPage.ClickCreateNewSystemButton();
    await browser.sleep(3000);
    await this.SystemsPage.ClickAddThisSystemButton();
    await browser.sleep(3000);
    await this.SystemsPage.ClickNextBeginTakeoffButton();
    await browser.sleep(3000);
  }

  public async AddCustomSystem(region: string, industry: string, estimate: Estimate, system: any) {
    await this.EstimateSetupForNewSystem(region, industry, estimate);
    await this.SystemsPage.EnterValueInItemNameTextbox(system);
    await this.SystemsPage.ClickAddSystemButton();
    await this.SystemsPage.ClickCreateNewSystemButton();
    await browser.sleep(3000);
    await this.SystemsPage.ClickAddThisSystemButton();
    await browser.sleep(3000);
  }

  public async AddNewSystem(region: string, industry: string, estimate: Estimate, system: any) {
    await this.AddSystemSanitaryVent(region, industry, estimate, system);
    await this.SystemsPage.ClickAllItemListsDropdownEditorIcons(0);
    await browser.sleep(3000);
  }

  public async AddSystemSanitaryVent(region: string, industry: string, estimate: Estimate, system: any) {
    await browser.sleep(3000);
    await this.EstimateSetupForNewSystem(region, industry, estimate);
    await browser.sleep(3000);
    const countOfAllSystemsFound = await new SystemsPage().ReturnCountOfAllSystems();
    await browser.sleep(3000);
    await this.SystemsPage.ClickSpecificSystem(system);
    await browser.sleep(3000);
    await this.SystemsPage.ClickCreateNewSystemButton();
    await browser.sleep(3000);
  }

  public async EstimateSetupForNewSystem(region: string, industry: string, estimate: Estimate) {
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await browser.sleep(3000);
    await new DrawingsPage().ClickContinueWithoutDrawingsLink();
    await browser.sleep(3000);
    await this.SystemsPage.ClickAddNewSystemButton();
    await browser.sleep(3000);
  }
} // end SystemsHelper
