import { browser } from 'protractor/built';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { ProjectsPage } from '../../../page-models/estimates/projects.page';
import { NavigationHelper } from '../../helpers/common/navigation.helper';

export class ProjectsHelper {
  constructor() {
    this.LeftHandMenuPage = new LeftHandMenuPage();
    this.NavigationHelper = new NavigationHelper();
    this.ProjectsPage = new ProjectsPage();
  }

  LeftHandMenuPage: LeftHandMenuPage;
  NavigationHelper: NavigationHelper;
  ProjectsPage: ProjectsPage;

  public async CreateProject(value) {
    await this.ProjectsPage.ClickCreateProjectButton();
    await browser.sleep(500);
    await this.ProjectsPage.EnterDataInProjectNameTextbox(value);
    await browser.sleep(500);
    await this.ProjectsPage.ClickCreateButtonOnPopup();
    await browser.sleep(5000);
  }

  public async DeleteAllProjects() {
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
    let countOfProjects = this.ProjectsPage.CountOfProjects();
    await browser.sleep(500);
    for (let i = 0; i < (await countOfProjects); i++) {
      await this.ProjectsPage.ClickFirstProject();
      await browser.sleep(500);
      await this.ProjectsPage.ClickDeleteButton();
      await browser.sleep(500);
      await this.ProjectsPage.ClickYesDeleteButton();
      //await browser.sleep(10000);
      await this.ProjectsPage.WaitForBusySpinnerInSearchToDisappear(60000);
      await browser.sleep(500);
    }
  }
} // end ProjectsHelper
