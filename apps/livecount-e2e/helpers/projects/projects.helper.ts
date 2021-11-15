import { ProjectsPage } from '../../page-models/projects.page';

export class ProjectsHelper {
  constructor() {
    this.ProjectsPage = new ProjectsPage();
  }
  ProjectsPage: ProjectsPage;


  public async CreateNewProject(projectName) {
    await this.ProjectsPage.ClickCreateProjectButton();
    await this.ProjectsPage.SendKeysProjectName(projectName);
    await this.ProjectsPage.ClickCreateButtonModal();
  };

} // end ProjectsHelper
