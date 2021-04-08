import { browser } from 'protractor';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import * as SearchTopaz from '../../../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { AuditTrailPage } from '../../../../../page-models/estimates/takeoff/audit-trail.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';
import { CustomItemPage } from '../../../../../page-models/item-manager/item-library/custom-item.page';
import * as CompanySettingsResources from '../../../../../common/resources/company-settings/company-settings.resources.json';

export class NewGraphicalTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.CustomItemPage = new CustomItemPage();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
  CustomItemPage: CustomItemPage;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async AddAnyNewGraphicalTakeoffWithSearch(estimate, drawing, scale, item, xArray, yArray, source, region) {
    await new EstimatesHelper().CreateFirstEstimate(estimate, region);
    await browser.sleep(3000);
    await new DrawingsHelper().UploadAnyDrawingFile(drawing);
    await browser.sleep(3000);
    await new SystemsPage().ClickNextBeginTakeoffButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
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
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(50000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(3000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCommitButton();
    await browser.sleep(3000);
    await new AuditTrailPage().WaitForBusySpinnerInSearchToDisappear(10000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(3000);
  }

  public async CreateCustomItemInTakeoff(estimate, drawing, scale, xArray, yArray, region) {
    await new EstimatesHelper().CreateFirstEstimate(estimate, region);
    await browser.sleep(3000);
    await new DrawingsHelper().UploadAnyDrawingFile(drawing);
    await browser.sleep(3000);
    await new SystemsPage().ClickNextBeginTakeoffButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCustomItemButton();
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox('a1');
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInCatalogNumber('a2');
    await browser.sleep(3000);
    // await this.CustomItemPage.ClickQuantityIsSelectorDropdown();
    await this.CustomItemPage.ClickQuantityIsGraphicalSelectorDropdown();
    await browser.sleep(3000);
    // await this.CustomItemPage.SelectLengthBased();
    await this.CustomItemPage.SelectLengthBasedGraphical();
    await browser.sleep(3000);

    switch (region) {
      case CompanySettingsResources.UnitedStatesCompanyElectrical:
      case CompanySettingsResources.CanadaCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
        await this.CustomItemPage.EnterValueInSizeOneTextbox('3');
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeTwoTextbox('4');
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeThreeTextbox('5');
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInItemTypeGraphicalTextbox('a6');
        await browser.sleep(3000);
        break;
      default:
        break;
    }

    await this.CustomItemPage.EnterValueInManufacturerGraphicalTextbox('a7');
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceGraphicalTextbox('8');
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceLaborUnitGraphicalTextbox('9');
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInLaborGraphicalTextbox('10');
    await browser.sleep(3000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await browser.sleep(3000);
    await this.CustomItemPage.ClickCreateAndCommitGraphicalButton();
    await browser.sleep(3000);
    await new AuditTrailPage().WaitForBusySpinnerInSearchToDisappear(10000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(3000);

    // await browser.sleep(10000);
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
    await this.NewGraphicalTakeoffPage.ClickManufacturerFilterIcon();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
  }
} // end NewGraphicalTakeoffHelper
