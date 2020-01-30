import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { WBSCreationPage } from "../../wbsCreationWizard/pages/wbs-creation.page";
import { SLTGlobals } from "../../globals/system-level-table-global";

const wbsCreationPage = new WBSCreationPage();

export class SystemLevelTablePage {
  static timeout = 30000;

  sectionHeader = element(by.id("system-level-tables"));
  newTablebutton = element(by.id("system-new-tableButton"));
  newTableList = element(by.id("system-new-tableList"));
  newTableButtonText = element(by.id("system-new-tableText"));
  newTableDropDownListItems = element.all(by.css("ul[id='system-new-tableList'] li a"));
  expandCollapseIcon = element.all(by.id("grid-icon-button"));
  wbsTableNames = element.all(by.css("div[id*='table-name-wbsType']"));
  costTypeTableSubmenu = element(by.id("table-name-cost"));
  unitsTableSubmenu = element(by.id("table-name-units"));
  wbsMoreButton = element.all(by.id("wbs-more-menuButton"));
  wbsMoreMenuList = element.all(by.id("wbs-more-menuList"))
  wbsTableSharingOption = element.all(by.css("a[id*='WBS Table Sharing']"));
  wbsMoreDeleteOption = element.all(by.css("a[id*='-item-Delete']"));
  wbsDeleteConfModal = element(by.id("dialog-wbsTypeDeleteConfirmModal"));
  wbsDeleteConfModalOkButton = element(by.id("ok-wbsTypeDeleteConfirmModalButton")); 
  wbsTableRows = element.all(by.xpath("//div[@class='row system-table-row']"));
  onlineWBSTableNames = element.all(by.xpath("//div[@class='col-auto d-flex status']/child::div[@class='online-indicator']/ancestor::div[@class='col-auto d-flex status']//parent::div[@class='row']/child::div[1]"));

  public async clickNewTableButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.newTablebutton, SystemLevelTablePage.timeout);
    await browser.actions().mouseMove(this.newTablebutton);
    await this.newTablebutton.click();
    await browserWaitUntilVisibilityOf(this.newTableList, SystemLevelTablePage.timeout);
  };

  public async selectWBSFromNewTable(): Promise<void> {
    await this.newTableDropDownListItems.first().click();
    await browserWaitUntilElementIsClickable(wbsCreationPage.createButton, SystemLevelTablePage.timeout);
  };

  public async expandCostTypes(): Promise<void> {
    await this.expandCollapseIcon.first().click();
    await browserWaitUntilVisibilityOf(this.costTypeTableSubmenu, SystemLevelTablePage.timeout);
  };

  public async collapseCostTypes(): Promise<void> {
    await this.expandCollapseIcon.first().click();
    await browserWaitUntilInvisibilityOf(this.costTypeTableSubmenu, SystemLevelTablePage.timeout);
  };

  public async expandWBS(): Promise<void> {
    await this.expandCollapseIcon.get(1).click();
    await browserWaitUntilVisibilityOf(this.wbsTableNames.first(), SystemLevelTablePage.timeout);
  };

  public async collapseWBS(): Promise<void> {
    await this.expandCollapseIcon.get(1).click();
    await browserWaitUntilInvisibilityOf(this.wbsTableNames.first(), SystemLevelTablePage.timeout);
  };

  public async expandUnits(): Promise<void> {
    await this.expandCollapseIcon.get(2).click();
    await browserWaitUntilVisibilityOf(this.unitsTableSubmenu, SystemLevelTablePage.timeout);
  };

  public async collapseUnits(): Promise<void> {
    await this.expandCollapseIcon.get(2).click();
    await browserWaitUntilInvisibilityOf(this.unitsTableSubmenu, SystemLevelTablePage.timeout);
  };

  public async getTheNameOfAnyExistingWBSTable(): Promise<string> {
    await browser.actions().mouseMove(this.wbsTableNames.last());
    return SLTGlobals.existingWBSTableName = await this.wbsTableNames.first().getText();
  };

  public async getNewTableButtonText(): Promise<string> {
    return await this.newTableButtonText.getText();
  };

  public async getNewTableDropDownListItems(): Promise<string> {
    return await this.newTableDropDownListItems.getText();
  };

  public async getSectionHeaderText(): Promise<string> {
    return await this.sectionHeader.getText();
  }

  public async clickSectionHeader(): Promise<void> {
    await this.sectionHeader.click();
  };

  public async isCostTypesRowExpanded(): Promise<boolean> {
    let result = await this.expandCollapseIcon.first().getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSRowExpanded(): Promise<boolean> {
    let result = await this.expandCollapseIcon.get(1).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  };

  public async isUnitsRowExpanded(): Promise<boolean> {
    let result = await this.expandCollapseIcon.get(2).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  };

  public async isCostTypeTableSubmenuDisplayed(): Promise<boolean> {
    return await this.costTypeTableSubmenu.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isAWBSSubmenuDisplayed(wbsName: string): Promise<boolean> {
    return await this.wbsTableNames.filter(async (wbs) => {
      const wbsTableName = await wbs.getText();
      return wbsTableName === wbsName;
    }).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isUnitsTableSubmenuDisplayed(): Promise<boolean> {
    return await this.unitsTableSubmenu.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickCostTypeTable(): Promise<void> {
    await this.costTypeTableSubmenu.click();
  };

  public async clickAWBSTable(wbsName: string): Promise<void> {
    await this.wbsTableNames.filter(async (wbs) => {
      const wbsTableName = await wbs.getText();
      return wbsTableName === wbsName;
    }).click();
  };

  public async clickUnitsTable(): Promise<void> {
    await this.unitsTableSubmenu.click();
  };

  public async clickWBSMoreButton(): Promise<void> {
    await this.wbsMoreButton.last().click();
    browserWaitUntilVisibilityOf(this.wbsMoreMenuList.last(), SystemLevelTablePage.timeout);
  };

  public async clickWBSMoreDeleteOption(): Promise<void> {
    await this.wbsMoreDeleteOption.last().click();
    await browserWaitUntilVisibilityOf(this.wbsDeleteConfModal, SystemLevelTablePage.timeout);
  };

  public async clickWBSDeleteConfModalOkButton(): Promise<void> {
    await this.wbsDeleteConfModalOkButton.click();
  };

  public async retrieveListOfOnlineWBSTables(): Promise<any> {
    await this.onlineWBSTableNames.each(async (onlineWBSTable) => {
      await onlineWBSTable.getText().then(async (text) => {
        await SLTGlobals.onlineWBSTables.push(text.toLocaleUpperCase());
      });
    });
    await SLTGlobals.onlineWBSTables.sort();
    return await SLTGlobals.onlineWBSTables;
  };
}