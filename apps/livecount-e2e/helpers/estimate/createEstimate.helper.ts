import { browser } from 'protractor';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';
import { DrawingsPage } from '../../../hcui-e2e/page-models/estimates/estimate-setup/drawings.page';

export class CreateEstimateHelper {
  constructor() {
    this.Estimate = new Estimate();
    this.EstimatesHelper = new EstimatesHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
  }
  Estimate: Estimate;
  EstimatesHelper: EstimatesHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  LeftHandMenuPage: LeftHandMenuPage;

  public async CreateNewProjectWithEstimateUploadDrawing(projectName, drawingName) {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    
    await this.EstimatesHelper.CreateFirstEstimate(this.Estimate);
    await new DrawingsPage().ClickContinueWithDrawingsLink();
    await new DrawingsPage().UploadFile(drawingName);

    return this.Estimate;
  }

  public async CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale) {
    const estimate = await this.CreateNewProjectWithEstimateUploadDrawing(projectName, drawingName);
    await this.LeftHandMenuPage.ClickTakeoffLink();
    await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();
    return estimate;
  };

} // end CreateEstimateHelper
