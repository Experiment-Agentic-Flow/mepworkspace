import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const systemLevelTablePage = new SystemLevelTablePage();

export class NavigateToCTT {

  public async navigateTOCTT() {
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  };

};