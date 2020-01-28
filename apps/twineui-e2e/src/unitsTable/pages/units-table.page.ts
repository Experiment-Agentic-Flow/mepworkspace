import { element, by } from "protractor";

export class UnitsTablePage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbUnitsTableName = element(by.id("bcrumb1"));

  public async getUnitsTableNameFromTheBreadcrumb(): Promise<string> {
    return await this.bcrumbUnitsTableName.getText();
  };

  public async clickBreadcrumb(): Promise<void> {
    await this.breadcrumb.click();
  };

}