import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();

const jsonCommon = require('../../common/testData/data.json');

export class DeleteAllUserDefinedWBSesUtil {

  public async deleteAllUserDefinedWBSes(): Promise<void> {
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.wbsTableNames.count().then(async (wbsesCount) => {
      if (wbsesCount > 2) {
        for (let i = wbsesCount; i > 2; i--) {
          await systemLevelTablePage.clickWBSMoreDeleteOption(2);
          await browserWaitUntilVisibilityOf(systemLevelTablePage.wbsTypeDeleteTextInput, 30000);
          await systemLevelTablePage.wbsTypeDeleteTextInput.sendKeys(jsonCommon.textInput.delete);
          await systemLevelTablePage.clickWBSDeleteConfModalOkButton();
        };
      };
    });
  };
};