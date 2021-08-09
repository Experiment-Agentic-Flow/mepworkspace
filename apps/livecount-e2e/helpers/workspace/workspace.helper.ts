import { browser } from 'protractor';
import { BrowserWaitHelper } from '../../../hcui-e2e/common/helpers/common/browser-wait.helper';
import { WorkspacePage } from '../../page-models/workspace.page';

export class WorkspaceHelper {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.WorkspacePage = new WorkspacePage();
  }

  WorkspacePage: WorkspacePage;
  BrowserWaitHelper: BrowserWaitHelper;

  public async DefineWorkspaceOnCreation(type, workspaceName?, scale?) {
    await browser.sleep(1000);

    switch (type) {
      case 'default':
        break;
      case 'custom':
        await this.WorkspacePage.SendKeysCreateWorkspaceNameField(workspaceName);
        await browser.sleep(500);
        await this.WorkspacePage.ClickCreateWorkspaceScaleField();
        await this.WorkspacePage.SelectScaleCreateWorkspaceScaleDropdown(scale);
        break;
      default:
        console.log('workspace type is invalid' + type);
    };

    await this.WorkspacePage.ClickCreateWorkspaceSaveButton();
  };
  
} // end WorkspaceHelper
