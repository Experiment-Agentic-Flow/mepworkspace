import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browser } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();

const jsonCommon = require('../../common/testData/data.json');

export class DeleteAllUserDefinedWBSesUtil {

  public async deleteAllUserDefinedWBSes(): Promise<void> {
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.wbsTableNames.count().then(async (wbsesCount) => {
      if (wbsesCount > 2) {
        for (let i = wbsesCount; i > 2; i--) {
          await systemLevelTablePage.clickWBSMoreButton(2);
          await systemLevelTablePage.clickWBSMoreDeleteOption(2);
          await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
          await systemLevelTablePage.clickWBSDeleteConfModalOkButton();
        };
      };
    });
  };
};