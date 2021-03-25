import { browser } from 'protractor';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { AuditTrailPage } from '../../../../../page-models/estimates/takeoff/audit-trail.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';
import * as BranchWiringResources from '../../../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as SearchTopaz from '../../../../../common/resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';

export class NewGraphicalTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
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
    await this.NewGraphicalTakeoffPage.ClickSearchIton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(item);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(30000);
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

  public async SearchForManufacturers(scale, itemToSearch, source) {
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchIton();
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
