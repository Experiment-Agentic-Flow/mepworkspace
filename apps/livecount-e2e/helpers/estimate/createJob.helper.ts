import { browser } from 'protractor';
import { AllDrawingsPage } from '../../page-models/allDrawings.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolbar.page';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { JobsPage } from '../../page-models/jobs.page';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';


export class CreateJobHelper {
  constructor() {
    this.Estimate = new Estimate();
    this.JobsPage = new JobsPage();
    this.NavigationHelper = new NavigationHelper();
  }
  Estimate: Estimate;
  JobsPage: JobsPage;
  NavigationHelper: NavigationHelper;

  public async CreateNewJob(estimate: Estimate) {
    await browser.sleep(3000);
    await this.JobsPage.ClickCreateJobButton();
    await this.JobsPage.EnterValueInJobNameTextbox(estimate.EstimateName);
    await this.JobsPage.SelectMeasurementUnitsRadioButton(estimate.MeasurementUnits);
    await this.JobsPage.ClickCreateJobButtonModal();
  };

  public async LoginCreateNewLiveCountJob() {
    await this.NavigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    await this.CreateNewJob(this.Estimate)
    await browser.sleep(1500)
    await this.JobsPage.DoubleClickJobRow();
    await browser.sleep(1500)
  };

  public async LoginCreateNewLiveCountJobUploadDrawing(drawingName) {
    await this.NavigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    await this.CreateNewJob(this.Estimate)
    await browser.sleep(1500);
    await this.JobsPage.DoubleClickJobRow();
    await browser.sleep(1500);
    await new AllDrawingsPage().UploadFile(drawingName);
    await browser.sleep(8000); // need to fix
    return this.Estimate;
  };

  public async CreateNewJobWithScaledDrawing(drawingName, drawingScale, view) {
    const estimate = await this.LoginCreateNewLiveCountJobUploadDrawing(drawingName);
    await browser.sleep(10000);
    await new LeftHandMenuPage().ClickTakeoffLink();
    await new NewGraphicalTakeoffPage().ClickItemToSelectInScaleDropdown(drawingScale);
    await new CanvasNavigationToolbarPage().ClickCanvasNavigationToolbarButton(view);
    return estimate;
  };

} // end CreateJobHelper

