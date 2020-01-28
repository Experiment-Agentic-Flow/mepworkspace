import { element, by, protractor, promise, browser } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));

  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  };

  public async clickBreadCrumb(): Promise<void> {
    await this.breadcrumb.click();
  };

}