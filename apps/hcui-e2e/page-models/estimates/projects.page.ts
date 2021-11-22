import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';



export class ProjectsPage {
  constructor() {    
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;
  
  AllProjects = element.all(by.css('[data-test-field="name"]'));
  CreateButtonOnPopup = element(by.id('btnCreateProject'));
  CreateProjectButton = element(by.id('createButton'));
  DeleteButton = element(by.id('deleteButton'));
  ProjectNameTextbox = element(by.id('projectName'));
  YesDeleteButton = element(by.id('modalSubmit'));
  BusySpinner = element(
    by.css(
      '[style="height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;"]'
    )
  );
  
  public async ClickCreateButtonOnPopup() {    
    await this.EventHandler.Click(this.CreateButtonOnPopup);
  }

  public async ClickCreateProjectButton() {    
    await this.EventHandler.Click(this.CreateProjectButton);
  }

  public async ClickDeleteButton() {    
    await this.EventHandler.Click(this.DeleteButton);
  }

  public async ClickFirstProject() {    
    await this.EventHandler.Click(this.AllProjects.get(0));
  }

  public async ClickYesDeleteButton() {    
    await this.EventHandler.Click(this.YesDeleteButton);
  }

  public async CountOfProjects() {
    return await this.EventHandler.CountOfElements(this.AllProjects);
  }

  public async DoubleClickFirstProject() {    
    await this.EventHandler.DoubleClick(this.AllProjects.get(0));
  }

  public async EnterDataInProjectNameTextbox(value) {
    await this.EventHandler.Click(this.ProjectNameTextbox);
    await this.EventHandler.SendKeys(value);
  }

  public async WaitForBusySpinnerInSearchToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinner, timeout);
  }
} // end ProjectsPage
