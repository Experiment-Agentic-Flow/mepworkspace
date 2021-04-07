import { browser } from 'protractor';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { AuditTrailPage } from '../../../../../page-models/estimates/takeoff/audit-trail.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';

export class NewFullScreenTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async AddAnyNewFullScreenTakeoffWithSearch(estimate, item, source, region) {
    await new EstimatesHelper().CreateFirstEstimate(estimate, region);    
    await browser.sleep(3000);
    await new SystemsPage().ClickNextBeginTakeoffButton();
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
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(30000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();    
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.EnterValueInEnterQuantityTextbox('4');
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickCommitButton();
    await browser.sleep(3000);
    await new AuditTrailPage().WaitForBusySpinnerInSearchToDisappear(10000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(3000);
  }
    
} // end NewFullScreenTakeoffHelper
