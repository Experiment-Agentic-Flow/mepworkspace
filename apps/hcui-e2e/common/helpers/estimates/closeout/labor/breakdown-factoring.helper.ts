import { browser } from 'protractor/built';
import * as DrawingBreakdownResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources';
import * as GlobalFactorResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/global-factor/global-factor.resources';
import * as SystemBreakdownResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/system-breakdown/system-breakdown.resources';
import * as DirectLaborResources from '../../../../../common/resources/estimates/closeout/labor/direct-labor/direct-labor.resources.json';
import * as ItemsResources from '../../../../../common/resources/estimates/estimate-setup/items/item-lists.resources.json';
import * as BranchWiringResources from '../../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { BreakdownFactoringPage } from '../../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import { DirectLaborPage } from '../../../../../page-models/estimates/closeout/labor/direct-labor.page';
import { LaborPage } from '../../../../../page-models/estimates/closeout/labor/labor.page';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { TicksheetPage } from '../../../../../page-models/estimates/takeoff/ticksheet.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { SystemsHelper } from '../../estimate-setup/systems/systems.helper';
import { EstimatesHelper } from '../../estimates.helper';

export class BreakdownFactoringHelper {
  constructor() {
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
    this.LaborPage = new LaborPage();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.SystemsPage = new SystemsPage();
    this.TicksheetPage = new TicksheetPage();
  }

  BreakdownFactoringPage: BreakdownFactoringPage;
  LaborPage: LaborPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SystemsPage: SystemsPage;
  TicksheetPage: TicksheetPage;

  public async InitialDrawingBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.DefiningBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(3000);
  }

  public async InitialGlobalFactor(region, industry, estimate, system) {
    await browser.sleep(5000);
    await new SystemsHelper().AddSystemSanitaryVent(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.SystemsPage.ClickAddThisSystemButton();
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.Takeoff);
    await browser.sleep(3000);
    await this.TicksheetPage.ClickStartTakeoffButton();
    await browser.sleep(3000);
    await this.TicksheetPage.SelectCopperTakeoffList();
    await browser.sleep(3000);
    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await browser.sleep(3000);
    await this.TicksheetPage.ClickCreateNewItemButton();
    await browser.sleep(3000);
    await this.TicksheetPage.EnterValueInItemNameTextbox(ItemsResources.CustomItemName);
    await browser.sleep(3000);
    await this.TicksheetPage.SelectFirstSizeInSizeOneDropdown();
    await browser.sleep(3000);
    await this.TicksheetPage.EnterValueInPriceTextbox(ItemsResources.CustomPrice);
    await browser.sleep(3000);
    await this.TicksheetPage.EnterValueInLaborHoursTextbox(ItemsResources.CustomLaborHours);
    await browser.sleep(3000);
    await this.TicksheetPage.ClickItemIsLengthBasedCheckbox();
    await browser.sleep(3000);
    await this.TicksheetPage.ClickCreateNewItemButtonOnPopup();
    await browser.sleep(5000);
    await this.TicksheetPage.EnterValueInQuantity(ItemsResources.TakeoffQuantity);
    await browser.sleep(3000);
    await this.TicksheetPage.ClickDoneButton();
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.Closeout);
    await browser.sleep(3000);
    await this.LaborPage.ClickBreakdownFactoringStartButton();
    await browser.sleep(5000);
  }

  public async InitialSystemBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.DefiningBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.SelectSystemFromBreakdownDropdown();
    await browser.sleep(3000);
  }

  public async MainBreakdownFactoring(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.UpdateDrawingAndGlobalBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.Closeout);
    await browser.sleep(3000);
    await this.LaborPage.ClickDirectLaborStartButton();
    await new DirectLaborPage().UpdateValueInAverageCrewRateCostTextbox(DirectLaborResources.Cost);
    await this.NavigationHelper.DirectlyTo(PagesResources.Closeout);
    await browser.sleep(30000);
  }

  public async SwitchDrawingToSystem(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.InitialDrawingBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.SelectSystemFromBreakdownDropdown();
    await browser.sleep(3000);
  }

  public async SwitchSystemToDrawing(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.InitialSystemBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(3000);
  }

  public async UpdateDrawingBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.InitialDrawingBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      DrawingBreakdownResources.UpdatedDrawingFactor
    );
    await browser.sleep(5000);
  }

  public async UpdateDrawingAndGlobalBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.UpdateGlobalFactor(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(5000);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(8000);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      DrawingBreakdownResources.UpdatedDrawingFactor
    );
    await browser.sleep(5000);
  }

  public async UpdateGlobalFactor(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.UpdateValueInGlobalFactorTextbox(GlobalFactorResources.UpdatedGlobalFactor);
    await browser.sleep(5000);
  }

  public async UpdateSystemBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.InitialSystemBreakdown(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      SystemBreakdownResources.UpdatedSystemFactor
    );
    await browser.sleep(5000);
  }

  public async UpdateSystemAndGlobalBreakdown(region, industry, estimate, system) {
    await browser.sleep(3000);
    await this.UpdateGlobalFactor(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(5000);
    await this.BreakdownFactoringPage.SelectSystemFromBreakdownDropdown();
    await browser.sleep(5000);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      SystemBreakdownResources.UpdatedSystemFactor
    );
    await browser.sleep(5000);
  }

  public async DrawingBreakdownForTopaz(estimate, newFullScreen?) {
    await new EstimatesHelper().CreateFirstEstimate(estimate);
    await browser.sleep(3000);
    await this.SystemsPage.ClickNextBeginTakeoffButton();

    if (newFullScreen) {
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickSearchIcon();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickContentSource();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(BranchWiringResources.TradeService);
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(BranchWiringResources.Part2IH7S21);
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickSearchButton();
      await browser.sleep(30000);
      await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(30000);
      await browser.sleep(30000);
      await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.EnterValueInEnterQuantityTextbox(ItemsResources.TakeoffQuantity);
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickCommitButton();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickNextSummaryButton();
      await browser.sleep(3000);
    } else {
      await this.TicksheetPage.ClickStartTakeoffButton();
      await this.TicksheetPage.ClickSearchAndCreateItemLink();
      await browser.sleep(2000);
      await this.TicksheetPage.EnterValueInTypeHereToSearchTextbox(BranchWiringResources.Part2IH7S21);
      await this.TicksheetPage.ClickSearchButton();
      await browser.sleep(3000);
      await this.TicksheetPage.ClickFirstItemReturnedFromSearch();
      await browser.sleep(3000);
      await this.TicksheetPage.ClickTakeoffItemButton();
      await browser.sleep(3000);
      await this.TicksheetPage.EnterValueInQuantity(ItemsResources.TakeoffQuantity);
      await browser.sleep(3000);
      await this.TicksheetPage.ClickDoneButton();
      await browser.sleep(3000);
      await this.TicksheetPage.ClickNextSummaryButton();
    }

    await browser.sleep(3000);
    await this.TicksheetPage.ClickNextCloseoutButton();
    await browser.sleep(3000);
    await this.LaborPage.ClickBreakdownFactoringStartButton();
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(5000);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(5000);
  }

  public async UpdateGlobalFactorValue(value) {
    await this.BreakdownFactoringPage.UpdateValueInGlobalFactorTextbox(value);
    await browser.sleep(5000);
  }

  public async UpdateDrawingOrSystemFactorValue(value) {
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(value);
    await browser.sleep(5000);
  }

  private async DefiningBreakdown(region, industry, estimate, system) {
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await browser.sleep(3000);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(3000);
  }
} // end BreakdownFactoringHelper
