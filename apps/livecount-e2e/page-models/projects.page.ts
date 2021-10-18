import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class ProjectsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  CreateProjectButton = element(by.id('createButton'));
  CreateProjectNameField = element(by.id('projectName'));
  CreateButtonModal = element(by.id('btnCreateProject'));

  public async ClickCreateProjectButton() {
    await this.EventHandler.Click(this.CreateProjectButton);
  };

  public async SendKeysProjectName(projectName) {
    await this.EventHandler.sendKeys(projectName, this.CreateProjectNameField);
  };

  public async ClickCreateButtonModal() {
    await this.EventHandler.Click(this.CreateButtonModal);
  };

} // end ProjectsPage
