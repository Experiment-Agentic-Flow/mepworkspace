import { browser } from 'protractor/built';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { BreakdownFactoringPage } from '../../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import { LaborPage } from '../../../../../page-models/estimates/closeout/labor/labor.page';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { TicksheetPage } from '../../../../../page-models/estimates/takeoff/ticksheet.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { SystemsHelper } from '../../estimate-setup/systems/systems.helper';

export class BreakdownFactoringHelper {
  constructor() {
    this.TicksheetPage = new TicksheetPage();
    this.NavigationHelper = new NavigationHelper();
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
  }

  TicksheetPage: TicksheetPage;
  NavigationHelper: NavigationHelper;
  BreakdownFactoringPage: BreakdownFactoringPage;

  public async InitialGlobalFactor(region, industry, estimate, system) {
    await new SystemsHelper().AddSystemSanitaryVent(region, industry, estimate, system);
    await new SystemsPage().ClickAddThisSystemButton();
    await this.NavigationHelper.DirectlyTo(PagesResources.Takeoff);
    await browser.sleep(1000);
    await this.TicksheetPage.ClickStartTakeoffButton();
    await this.TicksheetPage.SelectCopperTakeoffList();
    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await browser.sleep(1000);
    await this.TicksheetPage.ClickCreateNewItemButton();
    await browser.sleep(1000);
    await this.TicksheetPage.EnterValueInItemNameTextbox('test pipe');
    await browser.sleep(1000);
    await this.TicksheetPage.SelectFirstSizeInSizeOneDropdown();
    await browser.sleep(1000);
    await this.TicksheetPage.EnterValueInPriceTextbox('100');
    await browser.sleep(1000);
    await this.TicksheetPage.EnterValueInLaborHoursTextbox('10');
    await browser.sleep(1000);
    await this.TicksheetPage.ClickItemIsLengthBasedCheckbox();
    await browser.sleep(1000);
    await this.TicksheetPage.ClickCreateNewItemButtonOnPopup();
    await browser.sleep(3000);
    await this.TicksheetPage.EnterValueInQuantity('10');
    await browser.sleep(1000);
    await this.TicksheetPage.ClickDoneButton();
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.Closeout);
    await browser.sleep(1000);
    await new LaborPage().ClickBreakdownFactoringStartButton();
    await browser.sleep(1000);
  }

  public async UpdateGlobalFactor(region, industry, estimate, system) {
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await this.BreakdownFactoringPage.UpdateValueInGlobalFactorTextbox('10');
    await browser.sleep(5000);
  }

  public async InitialSystemBreakdown(region, industry, estimate, system) {
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1000);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1000);
    await this.BreakdownFactoringPage.SelectSystemFromBreakdownDropdown();
    await browser.sleep(1000);
  }

  public async UpdateSystemBreakdown(region, industry, estimate, system) {
    await this.InitialSystemBreakdown(region, industry, estimate, system);
    await this.BreakdownFactoringPage.UpdateValueInSystemFactorTextbox('10');
    await browser.sleep(5000);
  }
} // end BreakdownFactoringHelper
