import { browser } from 'protractor';
import { BrowserWaitHelper } from '../../../hcui-e2e/common/helpers/common/browser-wait.helper';
import { WorkspacePage } from '../../page-models/workspace.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { MenuPage } from '../../../hcui-e2e/page-models/common/menu.page';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';

export class WorkspaceHelper {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.WorkspacePage = new WorkspacePage();
    this.AnnotationHelper = new AnnotationHelper();
    this.MenuPage = new MenuPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
  }

  WorkspacePage: WorkspacePage;
  BrowserWaitHelper: BrowserWaitHelper;
  AnnotationHelper: AnnotationHelper;
  MenuPage: MenuPage;
  LeftHandMenuPage: LeftHandMenuPage;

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

  public async LockWorkspaceVerifyLockRetained(xArray, yArray) {
    await browser.sleep(500);

    await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xArray, yArray);
    await this.WorkspacePage.ClickLockWorkspaceButtonRightClickMenu();
    await this.MenuPage.ClickDrawingsMenu();
    await this.LeftHandMenuPage.ClickTakeoffLink();
    await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xArray, yArray);
  };

  public async MoveAnnotationVerifyMoveRetained(xArrayMoveStart, xArrayMoveEnd, yArrayMoveStart, yArrayMoveEnd) {
    await browser.sleep(500);

    await this.AnnotationHelper.mouseMoveToXYCoordClick(xArrayMoveStart, yArrayMoveStart);
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xArrayMoveStart, xArrayMoveEnd, yArrayMoveStart, yArrayMoveEnd);
    await this.MenuPage.ClickDrawingsMenu();
    await this.LeftHandMenuPage.ClickTakeoffLink();
  };

}; // end WorkspaceHelper
