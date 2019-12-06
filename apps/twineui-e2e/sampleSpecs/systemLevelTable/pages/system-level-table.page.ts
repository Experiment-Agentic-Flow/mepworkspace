import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { WBSCreationPage } from "../../wbsCreationWizard/pages/wbs-creation.page";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";

const wbsCreationPage = new WBSCreationPage();

export class SystemLevelTablePage {

  static timeout = 30000;

  newTablebutton = element(by.id("system-new-tableButton"));
  newTableList = element(by.id("system-new-tableList"));
  wbsOption = element(by.css("ul[id='system-new-tableList'] li a"));

  public async clickNewTableButton(): Promise<void> {

    await pageScrollBottom();

    await browser.actions().mouseMove(this.newTablebutton);

    await this.newTablebutton.click();
    
    await browserWaitUntilVisibilityOf(this.newTableList, SystemLevelTablePage.timeout);

  };

  public async selectWBSFromNewTable(): Promise<void> {

    await this.clickNewTableButton();
    
    await this.wbsOption.click();
    
    await browserWaitUntilElementIsClickable(wbsCreationPage.createButton, SystemLevelTablePage.timeout);
  
  };
}