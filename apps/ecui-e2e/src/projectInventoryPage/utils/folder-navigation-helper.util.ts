import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { element, by } from 'protractor';
import { CommonGlobals } from '../../globals/common-global';

export class FolderNavigationUtil {
  static timeout = 30000;

  public async navigateToFolderByName(folderName: string) {
    const folder = await element(by.css("div[id='folder-name'][title='" + folderName + "']"));
    await folder.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, FolderNavigationUtil.timeout);
  }
}
