import { browser } from 'protractor';
import { JobsPage } from '../../page-models/jobs.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

export class DeleteJobHelper {
  constructor() {
    this.NavigationHelper = new NavigationHelper();
    this.JobsPage = new JobsPage();
  }
  NavigationHelper: NavigationHelper;
  JobsPage: JobsPage;

  public async DeleteAllJobs() {
    await this.NavigationHelper.DirectlyTo(PagesResources.Jobs);
    await browser.sleep(500);
    const countOfJobs = await this.JobsPage.CountOfJobs();
    await browser.sleep(500);
    for (let i = 0; i < (await countOfJobs); i++) {
      await this.JobsPage.ClickJobRow();
      await browser.sleep(500);
      await this.JobsPage.ClickDeleteJobButton();
      await browser.sleep(500);
      await this.JobsPage.ClickAreYouSureDeleteButton();
      await browser.sleep(1500);
    }
  }
} // end DeleteJobHelper
