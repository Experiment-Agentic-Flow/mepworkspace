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

  private async CommonStepsToGetToDrawingScale(estimate, region, drawing, scale, language?) {
    await this.EstimatesHelper.CreateFirstEstimate(estimate, region, language);
    await this.DrawingsHelper.UploadAnyDrawingFile(drawing);
    await browser.sleep(6000);
    await this.SystemsPage.ClickNextBeginTakeoffButton();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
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
      await this.NewGraphicalTakeoffPage.ClickItemIsToSelect(measureType);
    }
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);

    if (isRightClickMenuCommit === true) {
      await this.AnnotationHelperUtils.rightClick();
      await browser.sleep(500);
      await this.NewGraphicalTakeoffPage.ClickRighClickCommitItem();
      await browser.sleep(500);
    } else {
      await this.NewGraphicalTakeoffPage.ClickCommitButton();
      await browser.sleep(500);
    }

    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(90000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(500);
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
    measureType?,
    language?
  ) {
    await this.FavoritesListsHelper.CreateFavoriteList(favoriteListName, region, source1, itemToSearch, language);
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);

    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale, language);
    
    await this.NewGraphicalTakeoffPage.ClickFavoritesIcon();
    await this.NewGraphicalTakeoffPage.ClickFavoritesChevronRightIcon();
    await this.FavoritesListPage.ClickCatalogNumberDisplayed();
    await this.FavoritesListPage.ClickFavoritesTakeoffButton();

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

    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(item);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(900);

    await this.CommonStepsToCompleteGraphicalTakeoff(
      xArray,
      yArray,
      source,
      region,
      isRightClickMenuCommit,
      measureType
    );
  }

  public async CreateCustomItemInTakeoff(estimate, drawing, scale, xArray, yArray, region, customItems) {
    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale);

    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await this.NewGraphicalTakeoffPage.ClickCreateItemButton();
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox(customItems[0]);
    await this.CustomItemPage.EnterValueInCatalogNumber(customItems[1]);
    await this.CustomItemPage.ClickQuantityIsGraphicalSelectorDropdown();
    await this.CustomItemPage.SelectLengthBasedGraphical();

    switch (region) {
      case CompanySettingsResources.USElec:
      case CompanySettingsResources.CAElec:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.UKMech:
        await this.CustomItemPage.EnterValueInSizeOneTextbox(customItems[2]);
        await this.CustomItemPage.EnterValueInSizeTwoTextbox(customItems[3]);
        await this.CustomItemPage.EnterValueInSizeThreeTextbox(customItems[4]);
        await this.CustomItemPage.EnterValueInItemTypeGraphicalTextbox(customItems[5]);
        break;
      default:
        break;
    }

    await this.CustomItemPage.EnterValueInManufacturerGraphicalTextbox(customItems[6]);
    await this.CustomItemPage.EnterValueInPriceGraphicalTextbox(customItems[7]);
    await this.CustomItemPage.EnterValueInPriceLaborUnitGraphicalTextbox(customItems[8]);
    await this.CustomItemPage.EnterValueInLaborGraphicalTextbox(customItems[9]);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await this.NewGraphicalTakeoffPage.ClickCreateAndCommitGraphicalButton();
    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(30000);
    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
  }

  public async SearchForManufacturers(scale, itemToSearch, source) {
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(itemToSearch);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);
    if (itemToSearch === SearchTopaz.TrimbleGeneric) {
      // needed because its taking roughly 3 minutes to get the results back
      // and if you have too long a timeout in the BrowserWaitUntilInvisibilityOf it throws error:
      // Failed: EADDRINUSE connect EADDRINUSE 127.0.0.1:53696
      // which results in a hung test that never cleans up and keeps the window open
      await browser.sleep(90000);
    }
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(60000);
    await browser.sleep(3000);
  }

  public async SearchForManufacturersAndFilter(scale, takeoffList, itemToSearch) {
    await this.SearchForManufacturers(scale, takeoffList, itemToSearch);
    await this.NewGraphicalTakeoffPage.ClickManufacturerFilterIcon();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
  }
} // end NewGraphicalTakeoffHelper
