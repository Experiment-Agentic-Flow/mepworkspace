import { element, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class UnitsTablePage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbUnitsTableName = element(by.id("bcrumb1"));

  public async getUnitsTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbUnitsTableName, UnitsTablePage.timeout);
    return await this.bcrumbUnitsTableName.getText();
  };

  public async clickBreadcrumb(): Promise<void> {
    await this.breadcrumb.click();
  };

}