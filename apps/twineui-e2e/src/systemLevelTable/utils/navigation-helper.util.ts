import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();

export class NavigateToCTT {

  public async navigateToCTT() {
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await browser.sleep(7000);
  };

};