import { browser } from 'protractor';
import { AnnotationHelper as AnnotationHelperUtils } from '../../../../../../../common_e2e_files/utils/annotationHelper.util';
import { NavigationHelper } from '../../../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import { ProjectsHelper } from '../../../../../common/helpers/estimates/projects.helper';
import { FavoritesListsHelper } from '../../../../../common/helpers/item-manager/favorites-lists.helper';
import * as CompanySettingsResources from '../../../../../common/resources/company-settings/company-settings.resources.json';
import * as SearchTopaz from '../../../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import { LeftHandMenuPage } from '../../../../../page-models/common/left-hand-menu.page';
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
    this.ProjectsHelper = new ProjectsHelper();
    this.FavoritesListsHelper = new FavoritesListsHelper();
    this.FavoritesListPage = new FavoritesListPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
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
  ProjectsHelper: ProjectsHelper;
  FavoritesListsHelper: FavoritesListsHelper;
  FavoritesListPage: FavoritesListPage;
  LeftHandMenuPage: LeftHandMenuPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SystemsPage: SystemsPage;

  private async CommonStepsToGetToDrawingScale(estimate, region, drawing, scale, language?) {
    await this.EstimatesHelper.CreateFirstEstimate(estimate, region, language);
    await this.PowerNap();
    await this.DrawingsHelper.UploadAnyDrawingFile(drawing);
    await browser.sleep(6000);
    await this.LeftHandMenuPage.ClickTakeoffLink();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.PowerNap();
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
      await this.PowerNap();
      await this.NewGraphicalTakeoffPage.ClickItemIsToSelect(measureType);
    }
    await browser.sleep(2000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);

    if (isRightClickMenuCommit === true) {
      await this.AnnotationHelperUtils.rightClick();
      await this.PowerNap();
      await this.NewGraphicalTakeoffPage.ClickRighClickCommitItem();
      await this.PowerNap();
    } else {
      await this.NewGraphicalTakeoffPage.ClickCommitButton();
      await this.PowerNap();
    }

    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(60000);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await this.PowerNap();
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
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(1500);
    await this.CommonStepsToGetToDrawingScale(estimate, region, drawing, scale, language);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickFavoritesIcon();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickFavoritesChevronRightIcon();
    await this.PowerNap();
    await this.FavoritesListPage.ClickCatalogNumberDisplayed();
    await this.PowerNap();
    await this.FavoritesListPage.ClickFavoritesTakeoffButton();
    await this.PowerNap();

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
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(item);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(60000);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await this.PowerNap();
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
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickCreateItemButton();
    await this.PowerNap();
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox(customItems[0]);
    await this.PowerNap();
    await this.CustomItemPage.EnterValueInCatalogNumber(customItems[1]);
    await this.PowerNap();
    await this.CustomItemPage.ClickQuantityIsGraphicalSelectorDropdown();
    await this.PowerNap();
    await this.CustomItemPage.SelectLengthBasedGraphical();
    await this.PowerNap();

    switch (region) {
      case CompanySettingsResources.USMech:
      case CompanySettingsResources.USElec:
      case CompanySettingsResources.CAMech:
      case CompanySettingsResources.CAElec:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.UKMech:
        await this.CustomItemPage.EnterValueInSizeOneTextbox(customItems[2]);
        await this.PowerNap();
        await this.CustomItemPage.EnterValueInSizeTwoTextbox(customItems[3]);
        await this.PowerNap();
        await this.CustomItemPage.EnterValueInSizeThreeTextbox(customItems[4]);
        await this.PowerNap();
        await this.CustomItemPage.EnterValueInItemTypeGraphicalTextbox(customItems[5]);
        await this.PowerNap();
        break;
      default:
        break;
    }

    await this.CustomItemPage.EnterValueInManufacturerGraphicalTextbox(customItems[6]);
    await this.PowerNap();
    await this.CustomItemPage.EnterValueInPriceGraphicalTextbox(customItems[7]);
    await this.PowerNap();
    await this.CustomItemPage.EnterValueInPriceLaborUnitGraphicalTextbox(customItems[8]);
    await this.PowerNap();
    await this.CustomItemPage.EnterValueInLaborGraphicalTextbox(customItems[9]);
    await this.PowerNap();
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickCreateAndCommitGraphicalButton();
    await this.PowerNap();
    await this.AuditTrailPage.WaitForBusySpinnerInSearchToDisappear(60000);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await this.PowerNap();
  }

  public async SearchForManufacturers(scale, itemToSearch, source, estimate, drawing) {
    await this.CommonStepsToGetToDrawingScale(estimate, null, drawing, scale);

    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(itemToSearch);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);

    if (itemToSearch === SearchTopaz.TrimbleGeneric) {
      // needed because its taking roughly 3 minutes to get the results back
      // and if you have too long a timeout in the BrowserWaitUntilInvisibilityOf it throws error:
      // Failed: EADDRINUSE connect EADDRINUSE 127.0.0.1:53696
      // which results in a hung test that never cleans up and keeps the window open
      await browser.sleep(90000);
    }
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(60000);
  }

  public async SearchForManufacturersAndFilter(scale, takeoffList, itemToSearch, estimate, drawing) {
    await this.SearchForManufacturers(scale, takeoffList, itemToSearch, estimate, drawing);
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.ClickManufacturerFilterIcon();
    await this.PowerNap();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(60000);
  }

  private async PowerNap() {
    await browser.sleep(800);
  }
} // end NewGraphicalTakeoffHelper
