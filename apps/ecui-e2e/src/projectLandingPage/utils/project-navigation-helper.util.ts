import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { element, by, browser } from 'protractor';
import { CommonGlobals } from '../../globals/common-global';

export class ProjectNavigationUtil {
  static timeout = 30000;

  public async navigateToProjectByName(projectName: string) {
    const project = await element(by.css("div[id='estimate-name'][title='" + projectName + "']"));
    await browser.driver.actions().mouseMove(project).perform();
    await project.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectNavigationUtil.timeout);
  }
}
