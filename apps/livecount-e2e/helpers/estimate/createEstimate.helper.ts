import { browser } from 'protractor';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { SystemsPage } from '../../../hcui-e2e/page-models/estimates/estimate-setup/systems/systems.page';

export class CreateEstimateHelper {
  constructor() {
    this.Estimate = new Estimate();
    this.EstimatesHelper = new EstimatesHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.SystemsPage = new SystemsPage();
  }
  Estimate: Estimate;
  EstimatesHelper: EstimatesHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SystemsPage: SystemsPage;

  public async CreateNewEstimateWithDrawing(drawingName) {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    await this.EstimatesHelper.DeleteAllEstimates();
    await this.EstimatesHelper.CreateFirstEstimate(this.Estimate);
    await new DrawingsHelper().UploadAnyDrawingFile(drawingName);
  };

  public async CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale) {
    await this.CreateNewEstimateWithDrawing(drawingName);
    await new SystemsPage().ClickNextBeginTakeoffButton();
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
  };
} // end CreateEstimateHelper
