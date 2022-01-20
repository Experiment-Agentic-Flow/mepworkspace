import { protractor, browser, by, element } from 'protractor/built';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { JobsPage } from '../../page-models/jobs.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';

export class SelectJobHelper {
  constructor() {
    this.Estimate = new Estimate();
    this.JobsPage = new JobsPage();
    this.NavigationHelper = new NavigationHelper();
  }
  Estimate: Estimate;
  JobsPage: JobsPage;
  NavigationHelper: NavigationHelper;

  public async SelectExistingJobByName(jobName) {
    await this.JobsPage.ClickJobNameSearchField();
    await browser.sleep(500);
    await this.JobsPage.SendKeysJobNameSearchField(jobName);
    await browser.sleep(2000);
    await this.JobsPage.DoubleClickJobRow();
  }

  public async LoginSelectExistingJobByName(email, password, jobName) {
    await this.NavigationHelper.LogonToSite(email, password);
    await this.SelectExistingJobByName(jobName);
  }
  
} // end SelectJobHelper
