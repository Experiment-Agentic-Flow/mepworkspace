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
    switch (type) {
      case 'default':
        break;
      case 'custom':
        await this.WorkspacePage.sendKeysCreateWorkspaceNameField(workspaceName);
        await this.WorkspacePage.selectScaleCreateWorkspaceScaleDropdown(scale);
        break;
      default:
        console.log('workspace type is invalid' + type);
    }
    await this.WorkspacePage.ClickCreateWorkspaceSaveButton();
  }
} // end WorkspaceHelper
