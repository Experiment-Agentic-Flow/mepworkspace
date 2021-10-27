import { browser, by, ElementFinder } from 'protractor/built';
import { ProjectsPage } from '../../../page-models/estimates/projects.page';
import { NavigationHelper } from '../../helpers/common/navigation.helper';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';

export class ProjectsHelper {
  constructor() {
    this.ProjectsPage = new ProjectsPage();
    this.NavigationHelper = new NavigationHelper();
  }
  ProjectsPage: ProjectsPage;
  NavigationHelper: NavigationHelper;

  public async CreateProject(value) {
    await this.ProjectsPage.ClickCreateProjectButton();
    await browser.sleep(500);
    await this.ProjectsPage.EnterDataInProjectNameTextbox(value);
    await browser.sleep(500);
    await this.ProjectsPage.ClickCreateButtonOnPopup();
    await browser.sleep(5000);
  }

  public async DeleteAllProjects() {
    await this.NavigationHelper.DirectlyTo(PagesResources.Projects);
    await browser.sleep(500);
    let countOfProjects = this.ProjectsPage.CountOfProjects();
    await browser.sleep(500);
    for (let i = 0; i < (await countOfProjects); i++) {
      await this.ProjectsPage.ClickFirstProject();
      await browser.sleep(500);
      await this.ProjectsPage.ClickDeleteButton();
      await browser.sleep(500);
      await this.ProjectsPage.ClickYesDeleteButton();
      await browser.sleep(10000);
    }
  }
  
  
} // end ProjectsHelper
