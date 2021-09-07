import { browser } from 'protractor';
import { BrowserWaitHelper } from '../../../hcui-e2e/common/helpers/common/browser-wait.helper';
import { WorkspacePage } from '../../page-models/workspace.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';

export class WorkspaceHelper {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.WorkspacePage = new WorkspacePage();
    this.AnnotationHelper = new AnnotationHelper();
  }

  WorkspacePage: WorkspacePage;
  BrowserWaitHelper: BrowserWaitHelper;
  AnnotationHelper: AnnotationHelper;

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
  
  public async CalibrateScaleWorkspace(distance, xArray, yArray) {

    await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
    await this.AnnotationHelper.endRun();
    await this.WorkspacePage.SendKeysCalibrateWorkspaceDistanceField(distance);
    await this.WorkspacePage.ClickCalibrateWorkspaceSetScaleButton();
  };

} // end WorkspaceHelper
