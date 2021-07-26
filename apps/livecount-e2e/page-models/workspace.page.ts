import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export class WorkspacePage {
  constructor() {
    this.EventHandler = new EventHandler();
    this.BrowserWaitHelper = new BrowserWaitHelper();
  }

  EventHandler: EventHandler;
  BrowserWaitHelper: BrowserWaitHelper;

  //element locators
  createWorkspaceNameField = element(by.id('createWorkspaceNameInput'));
  createWorkspaceScaleDropdown = element(by.id('createWorkspaceScaleInput'));
  createWorkspaceSaveButton= element(by.css('[class="dx-popup-content"]')).element(by.id('createWorkspaceSaveButton'));
  
  public async sendKeysCreateWorkspaceNameField(workspaceName) {
    await this.EventHandler.sendKeys(workspaceName, this.createWorkspaceNameField);
  }

  public async selectScaleCreateWorkspaceScaleDropdown(scale) {
    await this.EventHandler.SelectValueFromElement(this.createWorkspaceScaleDropdown, scale);
  }

  public async ClickCreateWorkspaceSaveButton() {
    await this.EventHandler.Click(this.createWorkspaceSaveButton);
  }
} // end WorkspacePage
