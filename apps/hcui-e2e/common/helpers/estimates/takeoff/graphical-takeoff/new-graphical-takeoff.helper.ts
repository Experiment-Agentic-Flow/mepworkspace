import { browser } from 'protractor';
import { AnnotationHelper as AnnotationHelperUtils } from '../../../../../../../common_e2e_files/utils/annotationHelper.util';
import { NavigationHelper } from '../../../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import { FavoritesListsHelper } from '../../../../../common/helpers/item-manager/favorites-lists.helper';
import * as CompanySettingsResources from '../../../../../common/resources/company-settings/company-settings.resources.json';
import * as SearchTopaz from '../../../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { AuditTrailPage } from '../../../../../page-models/estimates/takeoff/audit-trail.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { FavoritesListPage } from '../../../../../page-models/item-manager/favorites-lists/favorite-list.page';
import { CustomItemPage } from '../../../../../page-models/item-manager/item-library/custom-item.page';
import { AnnotationHelper } from '../../../common/annotations.helper';
export class NewGraphicalTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.AnnotationHelperUtils = new AnnotationHelperUtils();
    this.AuditTrailPage = new AuditTrailPage();
    this.CustomItemPage = new CustomItemPage();
    this.DrawingsHelper = new DrawingsHelper();
    this.EstimatesHelper = new EstimatesHelper();
    this.FavoritesListsHelper = new FavoritesListsHelper();
    this.FavoritesListPage = new FavoritesListPage();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.SystemsPage = new SystemsPage();
  }

  AnnotationHelper: AnnotationHelper;
  AnnotationHelperUtils: AnnotationHelperUtils;
  AuditTrailPage: AuditTrailPage;
  CustomItemPage: CustomItemPage;
  DrawingsHelper: DrawingsHelper;
  EstimatesHelper: EstimatesHelper;
  FavoritesListsHelper: FavoritesListsHelper;
  FavoritesListPage: FavoritesListPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SystemsPage: SystemsPage;

  private async CommonStepsToGetToDrawingScale(estimate, region, drawing, scale) {
    await this.EstimatesHelper.CreateFirstEstimate(estimate, region);
    await browser.sleep(3000);
    await this.DrawingsHelper.UploadAnyDrawingFile(drawing);
    await browser.sleep(6000);
    await this.SystemsPage.ClickNextBeginTakeoffButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await browser.sleep(3000);
  }

  private async CommonStepsToCompleteGraphicalTakeoff(
    xArray,
    yArray,
    source2,
    region,
    isRightClickMenuCommit?,
    measureType?
  ) {
    if (measureType === 'Length Based') {
      await this.NewGraphicalTakeoffPage.ClickMeasureType();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickItemIsToSelect(measureType);
      await browser.sleep(3000);
    }
    await browser.sleep(3000);

    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);

    if (isRightClickMenuCommit === true) {
      await this.AnnotationHelperUtils.rightClick();
      await browser.sleep(3000);
      await this.NewGraphicalTakeoffPage.ClickRighClickCommitItem();
      await browser.sleep(3000);
    } else {
      await this.NewGraphicalTakeoffPage.ClickCommitButton();
      await browser.sleep(3000);
    }

    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(10000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(3000);
  }

  public async AddFavoriteListToGraphicalTakeoff(
    favoriteListName,
    company,
    source1,
    itemToSearch,
    estimate,
    drawing,
    scale,
    item,
    xArray,
    yArray,
    source2,
    region,
    isRightClickMenuCommit?,
    measureType?
  ) {
    await this.FavoritesListsHelper.CreateFavoriteList(favoriteListName, region, source1, itemToSearch);
    await browser.sleep(3000);
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    await browser.sleep(3000);

    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale);
    await browser.sleep(3000);
    
    await this.NewGraphicalTakeoffPage.ClickFavoritesIcon();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickFavoritesChevronRightIcon();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickCatalogNumberDisplayed();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickFavoritesTakeoffButton();
    await browser.sleep(3000);

    await this.CommonStepsToCompleteGraphicalTakeoff(
      xArray,
      yArray,
      source2,
      region,
      isRightClickMenuCommit,
      measureType
    );
  }

  public async AddAnyNewGraphicalTakeoffWithSearch(
    estimate,
    drawing,
    scale,
    item,
    xArray,
    yArray,
    source,
    region,
    isRightClickMenuCommit?,
    measureType?
  ) {

    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale);
    await browser.sleep(3000);

    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(item);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(70000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(3000);

    await this.CommonStepsToCompleteGraphicalTakeoff(
      xArray,
      yArray,
      source,
      region,
      isRightClickMenuCommit,
      measureType
    );
    await browser.sleep(3000);
  }

  public async CreateCustomItemInTakeoff(estimate, drawing, scale, xArray, yArray, region, customItems) {
    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale);
    await await browser.sleep(3000);

    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCreateItemButton();
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox(customItems[0]);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInCatalogNumber(customItems[1]);
    await browser.sleep(3000);
    await this.CustomItemPage.ClickQuantityIsGraphicalSelectorDropdown();
    await browser.sleep(3000);
    await this.CustomItemPage.SelectLengthBasedGraphical();
    await browser.sleep(3000);

    switch (region) {
      case CompanySettingsResources.USElec:
      case CompanySettingsResources.CAElec:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.UKMech:
        await this.CustomItemPage.EnterValueInSizeOneTextbox(customItems[2]);
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeTwoTextbox(customItems[3]);
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeThreeTextbox(customItems[4]);
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInItemTypeGraphicalTextbox(customItems[5]);
        await browser.sleep(3000);
        break;
      default:
        break;
    }

    await this.CustomItemPage.EnterValueInManufacturerGraphicalTextbox(customItems[6]);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceGraphicalTextbox(customItems[7]);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceLaborUnitGraphicalTextbox(customItems[8]);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInLaborGraphicalTextbox(customItems[9]);
    await browser.sleep(3000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCreateAndCommitGraphicalButton();
    await browser.sleep(3000);
    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(10000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(3000);
  }

  public async SearchForManufacturers(scale, itemToSearch, source) {
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(itemToSearch);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);
    if (itemToSearch === SearchTopaz.TrimbleGeneric) {
      // needed because its taking roughly 3 minutes to get the results back
      // and if you have too long a timeout in the BrowserWaitUntilInvisibilityOf it throws error:
      // Failed: EADDRINUSE connect EADDRINUSE 127.0.0.1:53696
      // which results in a hung test that never cleans up and keeps the window open
      await browser.sleep(90000);
    }
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(30000);
  }

  public async SearchForManufacturersAndFilter(scale, takeoffList, itemToSearch) {
    await this.SearchForManufacturers(scale, takeoffList, itemToSearch);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickManufacturerFilterIcon();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
  }
} // end NewGraphicalTakeoffHelper
