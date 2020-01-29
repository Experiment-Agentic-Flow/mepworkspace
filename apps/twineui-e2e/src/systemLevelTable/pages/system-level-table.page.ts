import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { WBSCreationPage } from "../../wbsCreationWizard/pages/wbs-creation.page";
import { SLTGlobals } from "../../globals/system-level-table-global";

const wbsCreationPage = new WBSCreationPage();

export class SystemLevelTablePage {
  static timeout = 30000;

  newTablebutton = element(by.id("system-new-tableButton"));
  newTableList = element(by.id("system-new-tableList"));
  wbsOption = element(by.css("ul[id='system-new-tableList'] li a"));
  costType = element.all(by.id("name + x.type"));
  costTypesSubMenu = element(by.id("table-name-cost"));
  expandCollapseIcon = element.all(by.id("grid-icon-button"));
  wbsTableNames = element.all(by.css("div[id*='table-name-wbsType']"))
  wbsTableRows = element.all(by.xpath("//div[@class='row system-table-row']"));
  onlineWBSTableNames = element.all(by.xpath("//div[@class='col-auto d-flex status']/child::div[@class='online-indicator']/ancestor::div[@class='col-auto d-flex status']//parent::div[@class='row']/child::div[1]"));

  public async clickOnCostTypes(): Promise<void> {
    await this.costType.first().click();
  };

  public async clickOnCostTypeTableSubMenu(): Promise<void> {
    await this.costTypesSubMenu.click();
  };
  
  public async getExpandCollapseStatusForCostTypes() : Promise<any> {
    return await this.expandCollapseIcon.get(0).getAttribute("class");
  }

  public async clickNewTableButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.newTablebutton, SystemLevelTablePage.timeout);
    await browser.actions().mouseMove(this.newTablebutton);
    await this.newTablebutton.click();
    await browserWaitUntilVisibilityOf(this.newTableList, SystemLevelTablePage.timeout);
  };

  public async selectWBSFromNewTable(): Promise<void> {
    await this.clickNewTableButton();
    await this.wbsOption.click();
    await browserWaitUntilElementIsClickable(wbsCreationPage.createButton, SystemLevelTablePage.timeout);
  };

  public async expandWBSMenu(): Promise<void> {
    await this.expandCollapseIcon.get(1).click();
  };

  public async getTheNameOfAnyExistingWBSTable(): Promise<string> {
    await browser.actions().mouseMove(this.wbsTableNames.last());
    return SLTGlobals.existingWBSTableName = await this.wbsTableNames.first().getText();
  };

  public async retrieveListOfOnlineWBSTables(): Promise<any> {
    await this.onlineWBSTableNames.each(async (onlineWBSTable) => {
      await onlineWBSTable.getText().then(async (text) => {
        await SLTGlobals.onlineWBSTables.push(text.toLocaleUpperCase());
      });
    });
    await SLTGlobals.onlineWBSTables.sort();
    return await SLTGlobals.onlineWBSTables;
  }
}