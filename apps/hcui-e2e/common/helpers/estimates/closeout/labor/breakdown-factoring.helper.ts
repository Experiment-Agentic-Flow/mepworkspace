import { browser } from 'protractor/built';
import { ItemManagerHelper } from '../../../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../../../common/helpers/item-manager/modal.helper';
import * as CompanySettingsResources from '../../../../../common/resources/company-settings/company-settings.resources.json';
import * as DrawingBreakdownResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources';
import * as GlobalFactorResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/global-factor/global-factor.resources';
import * as SystemBreakdownResources from '../../../../../common/resources/estimates/closeout/labor/breakdown-factoring/system-breakdown/system-breakdown.resources';
import * as DirectLaborResources from '../../../../../common/resources/estimates/closeout/labor/direct-labor/direct-labor.resources.json';
import * as CustomItemListsResources from '../../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as ItemsResources from '../../../../../common/resources/estimates/estimate-setup/items/item-lists.resources.json';
import * as BranchWiringResources from '../../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../../../../page-models/common/left-hand-menu.page';
import { BreakdownFactoringPage } from '../../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import { DirectLaborPage } from '../../../../../page-models/estimates/closeout/labor/direct-labor.page';
import { LaborPage } from '../../../../../page-models/estimates/closeout/labor/labor.page';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { SearchPage } from '../../../../../page-models/estimates/takeoff/search.page';
import { TicksheetPage } from '../../../../../page-models/estimates/takeoff/ticksheet.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { EstimatesHelper } from '../../estimates.helper';

export class BreakdownFactoringHelper {
  constructor() {
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
    this.EstimatesHelper = new EstimatesHelper();
    this.ItemManagerHelper = new ItemManagerHelper();
    this.LaborPage = new LaborPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
    this.ModalHelper = new ModalHelper();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.SearchPage = new SearchPage();
    this.SystemsPage = new SystemsPage();
    this.TicksheetPage = new TicksheetPage();
  }

  BreakdownFactoringPage: BreakdownFactoringPage;
  EstimatesHelper: EstimatesHelper;
  ItemManagerHelper: ItemManagerHelper;
  LaborPage: LaborPage;
  LeftHandMenuPage: LeftHandMenuPage;
  ModalHelper: ModalHelper;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SearchPage: SearchPage;
  SystemsPage: SystemsPage;
  TicksheetPage: TicksheetPage;

  public async InitialDrawingBreakdown(region, industry, estimate, system) {
    await this.DefiningBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(1500);
  }

  public async InitialGlobalFactor(region, industry, estimate, system) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerHelper.DisplayAddNewItemListModal();
    await browser.sleep(1500);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
    await browser.sleep(1500);

    await this.ItemManagerHelper.CreateCustomItem(
      CompanySettingsResources.USMech,
      ItemsResources.CustomItemName,
      ItemsResources.CustomPrice,
      ItemsResources.CustomLaborHours,
      '1',
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.Material,
      CustomItemListsResources.ItemType,
      CustomItemListsResources.Manufacturer,
      CustomItemListsResources.CountBased
    );

    await browser.sleep(1500);
    await this.NavigationHelper.DirectlyTo(PagesResources.Projects);
    await browser.sleep(1500);
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await browser.sleep(3000);
    await this.LeftHandMenuPage.ClickTakeoffLink('fullScreen');
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickLibraryIcon();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect('Item Library');
    await browser.sleep(1500);
    await this.SearchPage.ClickAllItemLibraryToggleArrowChevronsByName(CustomItemListsResources.CustomItemList1);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.EnterValueInEnterQuantityTextbox(ItemsResources.TakeoffQuantity);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickCommitButton();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickSummaryLink();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickCloseoutLink();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickLaborLink();
    await browser.sleep(1500);
    await this.LaborPage.ClickBreakdownFactoringStartButton();
    await browser.sleep(1500);
  }

  public async InitialWBSBreakdown(region, industry, estimate, system) {
    await this.DefiningBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectWBSBreakdownFromBreakdownDropdown();
    await browser.sleep(1500);
  }

  public async MainBreakdownFactoring(region, industry, estimate, system) {
    await this.UpdateDrawingAndGlobalBreakdown(region, industry, estimate, system);
    await this.LeftHandMenuPage.ClickBackToLaborLink();
    await browser.sleep(1500);
    await this.LaborPage.ClickDirectLaborStartButton();
    await browser.sleep(1500);
    await new DirectLaborPage().UpdateValueInAverageCrewRateCostTextbox(DirectLaborResources.Cost);
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickBackToLaborLink();
    await browser.sleep(1500);
  }

  public async SwitchDrawingToWBS(region, industry, estimate, system) {
    await this.InitialDrawingBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectWBSBreakdownFromBreakdownDropdown();
  }

  public async SwitchWBSToDrawing(region, industry, estimate, system) {
    await this.InitialWBSBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
  }

  public async UpdateDrawingBreakdown(region, industry, estimate, system) {
    await this.InitialDrawingBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      DrawingBreakdownResources.UpdatedDrawingFactor
    );
  }

  public async UpdateDrawingAndGlobalBreakdown(region, industry, estimate, system) {
    await this.UpdateGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      DrawingBreakdownResources.UpdatedDrawingFactor
    );
    await browser.sleep(1500);
  }

  public async UpdateGlobalFactor(region, industry, estimate, system) {
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInGlobalFactorTextbox(GlobalFactorResources.UpdatedGlobalFactor);
    await browser.sleep(1500);
  }

  public async UpdateWBSBreakdown(region, industry, estimate, system) {
    await this.InitialWBSBreakdown(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      SystemBreakdownResources.UpdatedSystemFactor
    );
    await browser.sleep(1000);
  }

  public async UpdateSystemAndGlobalBreakdown(region, industry, estimate, system) {
    await this.UpdateGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectSystemFromBreakdownDropdown();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      SystemBreakdownResources.UpdatedSystemFactor
    );
    await browser.sleep(1500);
  }

  public async UpdateWBSAndGlobalBreakdown(region, industry, estimate, system) {
    await this.UpdateGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectWBSBreakdownFromBreakdownDropdown();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(
      SystemBreakdownResources.UpdatedSystemFactor
    );
    await browser.sleep(1500);
  }

  public async DrawingBreakdownForTopaz(estimate, newFullScreen?) {
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickTakeoffLink('fullScreen');
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(BranchWiringResources.TradeService);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(BranchWiringResources.Part2IH7S21);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(60000);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.EnterValueInEnterQuantityTextbox(ItemsResources.TakeoffQuantity);
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickCommitButton();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickSummaryLink();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickCloseoutLink();
    await browser.sleep(1500);
    await this.LeftHandMenuPage.ClickLaborLink();
    await browser.sleep(1500);
    await this.LaborPage.ClickBreakdownFactoringStartButton();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.SelectDrawingFromBreakdownDropdown();
    await browser.sleep(1500);
  }

  public async UpdateGlobalFactorValue(value) {
    await this.BreakdownFactoringPage.UpdateValueInGlobalFactorTextbox(value);
    await browser.sleep(2000);
  }

  public async UpdateDrawingOrSystemFactorValue(value) {
    await this.BreakdownFactoringPage.UpdateValueInDrawingOrSystemFactorTextbox(value);
    await browser.sleep(2000);
  }

  private async DefiningBreakdown(region, industry, estimate, system) {
    await this.InitialGlobalFactor(region, industry, estimate, system);
    await browser.sleep(1500);
    await this.BreakdownFactoringPage.ClickAddABreakdownButton();
    await browser.sleep(1500);
  }
} // end BreakdownFactoringHelper
