import { element, by, browser, protractor } from 'protractor';
import { browserWaitUntilElementIsClickable, browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { ProjectCreationPage } from '../../projectCreation/pages/project-creation.page';
import { ProjectGlobals } from "../../globals/project-landing-page-globals";
import { CommonGlobals } from '../../globals/common-global';

const projectCreationPage = new ProjectCreationPage();

export class ProjectLandingPage {
  static timeout = 90000;

  createProjectButton = element(by.id('add-estimateButton'));
  projectName = element.all(by.id('estimate-name'));

  public async clickCreateProjectButton() {
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectLandingPage.timeout); 
    await this.createProjectButton.click();
    await browserWaitUntilElementIsClickable(projectCreationPage.escButton, ProjectLandingPage.timeout);
    await browser.sleep(1000);
  }

  public async isCreateProjectButtonDisplayed(): Promise<boolean> {
    return await this.createProjectButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getTheNameOfAnyExistingProject(): Promise<string> {
    await browser.actions().mouseMove(this.projectName.last());
    return ProjectGlobals.existingProjectName = await this.projectName.first().getText();
  }
}
