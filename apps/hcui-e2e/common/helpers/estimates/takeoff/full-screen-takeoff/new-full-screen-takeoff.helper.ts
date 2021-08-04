import { browser } from 'protractor';
import { DrawingsHelper } from '../../../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../../../common/helpers/estimates/estimates.helper';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { AuditTrailPage } from '../../../../../page-models/estimates/takeoff/audit-trail.page';
import { NewGraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';
import { LeftHandMenuPage } from '../../../../../page-models/common/left-hand-menu.page';

export class NewFullScreenTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.LeftHandMenuPage = new LeftHandMenuPage();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
  LeftHandMenuPage: LeftHandMenuPage;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async AddAnyNewFullScreenTakeoffWithSearch(estimate, item, source, region) {
    await new EstimatesHelper().CreateFirstEstimate(estimate, region);
    await this.LeftHandMenuPage.ClickTakeoffLink('fullScreen');
    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(item);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(60000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.EnterValueInEnterQuantityTextbox('4');
    await this.NewGraphicalTakeoffPage.ClickCommitButton();
    await new AuditTrailPage().WaitForBusySpinnerInSearchToDisappear(60000);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    await browser.sleep(500);
  }
    
} // end NewFullScreenTakeoffHelper
