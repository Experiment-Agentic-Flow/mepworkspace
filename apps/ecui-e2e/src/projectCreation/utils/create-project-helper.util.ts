import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import {
  waitForTextToBePresentInElement,
  browserWaitUntilInvisibilityOf
} from '../../common/utils/browser-wait-helper.util';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { CommonGlobals } from '../../globals/common-global';
import { ProjectInventoryPage } from '../../projectInventoryPage/pages/project-inventory.page';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';

const projectLandingPage = new ProjectLandingPage();
const projectCreationPage = new ProjectCreationPage();
const projectInventoryPage = new ProjectInventoryPage();
const estimateCreationPage = new EstimateCreationPage();

export class CreateProjectUtil {
  static timeout = 60000;
  public async createNewProject(projectDuration: number = 120) {
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.editProjectName();
    await projectCreationPage.clickNextButton();
    await projectCreationPage.editLocation();
    await projectCreationPage.editArchitectName();
    await projectCreationPage.editClientName();
    await projectCreationPage.editClientAddress();
    await projectCreationPage.editProjectDuration(projectDuration);
    await projectCreationPage.editProjectSize();
    await projectCreationPage.clickCreateButton();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, CreateProjectUtil.timeout);
    await waitForTextToBePresentInElement(
      projectInventoryPage.projectNameBreadcrumb,
      ProjectCreationGlobals.projectName
    );
  }
}
