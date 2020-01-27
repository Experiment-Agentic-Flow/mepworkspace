import { element, by, protractor, promise, browser } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class ItemsPage {
  static timeout = 60000;

  costLibraryNameBreadCrumb = element(by.id("bcrumb1"));

  public async getBreadCrumbText(): Promise<string> {
    return ItemsPageGlobals.costLibraryNameBreadCrumb = await this.costLibraryNameBreadCrumb.getText();
  };

  public async clickBreadCrumb(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.costLibraryNameBreadCrumb, ItemsPage.timeout);
    await this.costLibraryNameBreadCrumb.click();
  };

}