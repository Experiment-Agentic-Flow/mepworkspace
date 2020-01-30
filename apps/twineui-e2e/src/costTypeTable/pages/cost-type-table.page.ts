import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const systemLevelTablePage = new SystemLevelTablePage();

export class CostTypeTablePage {

  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCostTypeTableName = element(by.id("bcrumb1"));

  public async getCostTypeTableNameFromBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbCostTypeTableName, CostTypeTablePage.timeout);
    return await this.bcrumbCostTypeTableName.getText();
  };

  public async clickBreadcrumb(): Promise<void> {
    await this.breadcrumb.click();
    await browserWaitUntilVisibilityOf(systemLevelTablePage.sectionHeader, CostTypeTablePage.timeout);
  };
}