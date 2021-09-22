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
  createWorkspaceScaleDropdownOptions = element.all(by.css('[class="ng-option-label"]'));
  createWorkspaceSaveButton= element(by.id('createWorkspaceForm')).element(by.id('createWorkspaceSaveButton'));
  createWorkspaceDistanceField= element(by.id('paneForm')).element(by.id('paneInput'));
  createWorkspaceSetScaleButton= element(by.id('paneButtonContainer')).element(by.id('pane-button-primary'));
  lockWorkspaceButtonRightClickMenu = element(by.id('annotationWorkspaceLock'));
  
  public async SendKeysCreateWorkspaceNameField(workspaceName) {
    await this.EventHandler.sendKeys(workspaceName, this.createWorkspaceNameField);
  };

  public async ClickCreateWorkspaceScaleField() {
    await this.EventHandler.Click(this.createWorkspaceScaleDropdown);
  };

  public async SelectScaleCreateWorkspaceScaleDropdown(scale) {
    await this.EventHandler.SelectValueFromElement(this.createWorkspaceScaleDropdownOptions, scale);
  };

  public async ClickCreateWorkspaceSaveButton() {
    await this.EventHandler.Click(this.createWorkspaceSaveButton);
  };

  public async SendKeysCalibrateWorkspaceDistanceField(distance) {
    await this.EventHandler.sendKeys(distance, this.createWorkspaceDistanceField);
  };

  public async ClickCalibrateWorkspaceSetScaleButton() {
    await this.EventHandler.Click(this.createWorkspaceSetScaleButton);
  };

  public async ClickLockWorkspaceButtonRightClickMenu() {
    await this.EventHandler.Click(this.lockWorkspaceButtonRightClickMenu);
  };

  public async getTextLockWorkspaceButtonRightClickMenu() {
    await this.EventHandler.GetElementText(this.lockWorkspaceButtonRightClickMenu);
  };
  
} // end WorkspacePage
