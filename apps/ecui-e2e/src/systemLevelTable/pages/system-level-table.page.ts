import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilElementIsClickable
} from '../../common/utils/browser-wait-helper.util';
import { WBSCreationPage } from '../../wbsCreationWizard/pages/wbs-creation.page';
import { SLTGlobals } from '../../globals/system-level-table-global';
import {
  waitForTextToBePresentInElement,
  waitForElementNotToBeClickable
} from '../../common/utils/browser-wait-helper.util';
import { WBSItemsPage } from '../../wbsTable/pages/wbs-items.page';

const wbsCreationPage = new WBSCreationPage();
const wbsItemsPage = new WBSItemsPage();

const jsonSystemLevelTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class SystemLevelTablePage {
  static timeout = 120000;

  sectionHeader = element(by.id('system-level-tables'));
  newTablebutton = element(by.id('system-new-tableButton'));
  newTableList = element(by.id('system-new-tableList'));
  newTableButtonText = element(by.id('system-new-tableText'));
  newTableDropDownListItems = element.all(by.css("ul[id='system-new-tableList'] li a"));
  expandCollapseIcon = element.all(by.id('grid-icon-button'));
  wbsTableNames = element.all(by.css("div[id*='table-name-wbsType']"));
  costTypeTableSubmenu = element(by.id('table-name-cost'));
  unitsTableSubmenu = element(by.id('table-name-units'));
  formulaTableSubmenu = element(by.id('formulas'));
  wbsMoreButton = element.all(by.id('wbs-more-menuButton'));
  wbsMoreMenuList = element.all(by.id('wbs-more-menuList'));
  wbsTableSharingOption = element.all(by.css("a[id*='WBS Table Sharing']"));
  wbsMoreDeleteOption = element.all(by.css("ul[id='wbs-more-menuList'] li a[id='bsdropdown-noroute-item-Delete']"));
  wbsDeleteConfModal = element(by.id('dialog-wbsTypeDeleteConfirmModal'));
  wbsDeleteConfModalTitle = element(by.id('title-wbsTypeDeleteConfirmModal'));
  wbsDeleteConfModalDescription = element(by.id('paragraphs-wbsTypeDeleteConfirmModal'));
  wbsTypeDeleteLabel = element(by.id('label-wbsTypeDeleteConfirmModal'));
  wbsTypeDeleteTextInput = element(by.id('logic-wbsTypeDeleteConfirmModal'));
  wbsTypeDeleteTextInputBar = element(by.id('name-text-wbsTypeDeleteConfirmModal'));
  wbsDeleteConfModalCancelButton = element(by.id('cancel-wbsTypeDeleteConfirmModalButton'));
  wbsDeleteConfModalOkButton = element(by.id('ok-wbsTypeDeleteConfirmModalButton'));
  cantDeleteWBSModal = element(by.id('dialog-wbsTypeCantDeleteModal'));
  cantDeleteWBSModalTitle = element(by.id('title-wbsTypeCantDeleteModal'));
  cantDeleteWBSModalDescription = element(by.id('paragraphs-wbsTypeCantDeleteModal'));
  cantDeleteWBSModalOkButton = element(by.id('ok-wbsTypeCantDeleteModalButton'));
  cantTakeWBSOfflineModal = element(by.id('dialog-wbsTypeCantChangeOnlineModal'));
  cantTakeWBSOfflineModalTitle = element(by.id('title-wbsTypeCantChangeOnlineModal'));
  cantTakeWBSOfflineModalDescription = element(by.id('paragraphs-wbsTypeCantChangeOnlineModal'));
  cantTakeWBSOfflineModalOkButton = element(by.id('ok-wbsTypeCantChangeOnlineModalButton'));
  snackbar = element(by.css("tr td[class='snacktext']"));
  wbsStatusText = element.all(by.className('ticons ticons status-text'));
  wbsStatusIndicator = element.all(by.css("div[id='status-indicator'][class*='line-indicator']"));
  wbsTableRows = element.all(by.xpath("//div[@class='row system-table-row']"));
  systemLevelTableMenus = element.all(by.id('name + x.type'));
  costTypeTable = element(by.id('table-name-cost'));
  bcrumb1 = element(by.id('bcrumb1'));
  onlineWBSTableNames = element.all(
    by.xpath(
      "//div[@class='col-auto d-flex status']/child::div[@class='online-indicator']/ancestor::div[@class='col-auto d-flex status']//parent::div[@class='row']/child::div[1]"
    )
  );
  goButtonGainSite = element(by.className('apt-widget-icon-frame'));

  public async clickNewTableButton() {
    await browserWaitUntilVisibilityOf(this.newTablebutton, SystemLevelTablePage.timeout);
    await browser.actions().mouseMove(this.newTablebutton);
    await this.newTablebutton.click();
    await browserWaitUntilVisibilityOf(this.newTableList, SystemLevelTablePage.timeout);
  }

  public async selectWBSFromNewTable() {
    await this.newTableDropDownListItems.first().click();
    await browserWaitUntilVisibilityOf(wbsCreationPage.createButton, SystemLevelTablePage.timeout);
    await browser.sleep(2000);
  }

  public async expandCostTypes(): Promise<void> {
    const result = await this.expandCollapseIcon.first().getAttribute('class');

    if (result === 'ticons ticons-chevron_right') {
      await this.expandCollapseIcon.first().click();
      await browserWaitUntilVisibilityOf(this.costTypeTableSubmenu, SystemLevelTablePage.timeout);
    }
  }

  public async collapseCostTypes() {
    await browserWaitUntilVisibilityOf(this.expandCollapseIcon.first(), SystemLevelTablePage.timeout);
    await this.expandCollapseIcon.first().click();
    await browserWaitUntilInvisibilityOf(this.costTypeTableSubmenu, SystemLevelTablePage.timeout);
  }

  public async expandWBS() {
    const result = await this.expandCollapseIcon.get(1).getAttribute('class');

    if (result === 'ticons ticons-chevron_right') {
      await this.expandCollapseIcon.get(1).click();
      await browserWaitUntilVisibilityOf(this.wbsTableNames.first(), SystemLevelTablePage.timeout);
    }
  }

  public async collapseWBS() {
    await this.expandCollapseIcon.get(1).click();
    await browserWaitUntilInvisibilityOf(this.wbsTableNames.first(), SystemLevelTablePage.timeout);
  }

  public async expandUnits() {
    const result = await this.expandCollapseIcon.get(2).getAttribute('class');

    if (result === 'ticons ticons-chevron_right') {
      await this.expandCollapseIcon.get(2).click();
      await browserWaitUntilVisibilityOf(this.unitsTableSubmenu, SystemLevelTablePage.timeout);
    }
  }

  public async collapseUnits() {
    await this.expandCollapseIcon.get(2).click();
    await browserWaitUntilInvisibilityOf(this.unitsTableSubmenu, SystemLevelTablePage.timeout);
  }

  public async expandFormula() {
    const result = await this.expandCollapseIcon.get(3).getAttribute('class');

    if (result === 'ticons ticons-chevron_right') {
      await this.expandCollapseIcon.get(3).click();
      await browserWaitUntilVisibilityOf(this.formulaTableSubmenu, SystemLevelTablePage.timeout);
    }
  }

  public async getTheNameOfAnyExistingWBSTable(): Promise<string> {
    await browser.actions().mouseMove(this.wbsTableNames.last());
    return SLTGlobals.existingWBSTableName = await this.wbsTableNames.first().getText();
  }

  public async getNewTableButtonText(): Promise<string> {
    return await this.newTableButtonText.getText();
  }

  public async getNewTableDropDownListItems(): Promise<string> {
    return await this.newTableDropDownListItems.getText();
  }

  public async getSectionHeaderText(): Promise<string> {
    return await this.sectionHeader.getText();
  }

  public async clickSectionHeader() {
    await this.sectionHeader.click();
  }

  public async isCostTypesRowExpanded(): Promise<boolean> {
    const result = await this.expandCollapseIcon.first().getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async isWBSRowExpanded(): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(1).getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async isUnitsRowExpanded(): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(2).getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async isCostTypeTableSubmenuDisplayed(): Promise<boolean> {
    return await this.costTypeTableSubmenu.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isAWBSSubmenuDisplayed(wbsName: string): Promise<boolean> {
    return await this.wbsTableNames
      .filter(async wbs => {
        const wbsTableName = await wbs.getText();
        return wbsTableName === wbsName;
      })
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async isUnitsTableSubmenuDisplayed(): Promise<boolean> {
    return await this.unitsTableSubmenu.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickAWBSTable(wbsName: string) {
    await this.wbsTableNames
      .filter(async wbs => {
        const wbsTableName = await wbs.getText();
        return wbsTableName === wbsName;
      })
      .click();
    await browserWaitUntilVisibilityOf(wbsItemsPage.bcrumbWBSTableName, WBSItemsPage.timeout);
  }

  public async clickWBSMoreButton(indexNumber: number) {
    await browserWaitUntilVisibilityOf(this.wbsMoreButton.get(indexNumber), SystemLevelTablePage.timeout);
    await this.wbsMoreButton.get(indexNumber).click();
  }

  public async getWBSMoreMenuListItems(indexNumber: number): Promise<string> {
    const wbsMoreMenuListItems = element
      .all(by.id('wbs-more-menuList'))
      .get(indexNumber)
      .all(by.css('li a'));
    return await wbsMoreMenuListItems.getText();
  }

  public async clickWBSMoreDeleteOption(indexNumber: number) {
    await this.clickWBSMoreButton(indexNumber);
    await this.wbsMoreDeleteOption.get(indexNumber).click();
    await browserWaitUntilElementIsClickable(this.wbsTypeDeleteTextInput, SystemLevelTablePage.timeout);
  }

  public async deleteAWBSTable(indexNumber: number) {
    await this.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(indexNumber);
    await browser.sleep(1000);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete);
    await this.clickWBSDeleteConfModalOkButton();
  }

  public async pressEnterKeyWhenWBSMoreDeleteHasTabFocus(indexNumber: number) {
    await this.clickWBSMoreButton(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
  }

  public async getWBSStatusText(indexNumber: number): Promise<string> {
    return await this.wbsStatusText.get(indexNumber).getText();
  }

  public async clickEnableDisableWBSTableSharing(indexNumber: number) {
    await this.clickWBSMoreButton(indexNumber);
    await this.wbsTableSharingOption.get(indexNumber).click();
    await browser.sleep(2000);
  }

  public async clickWBSDeleteConfModalOkButton() {
    await this.wbsDeleteConfModalOkButton.click();
    await waitForTextToBePresentInElement(this.snackbar, jsonSystemLevelTableData.snackbar.wbsTableDelete);
    await browser.sleep(4000);
  }

  public async deleteWBSByPressingEnterKeyAfterTypingInDeleteText() {
    await this.wbsTypeDeleteTextInput.sendKeys(jsonCommon.textInput.delete);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await waitForTextToBePresentInElement(this.snackbar, jsonSystemLevelTableData.snackbar.wbsTableDelete);
    await browser.sleep(4000);
  }

  public async getListOfOnlineWBSTables(): Promise<string[]> {
    await this.onlineWBSTableNames.each(async onlineWBSTable => {
      await onlineWBSTable.getText().then(async text => {
        await SLTGlobals.onlineWBSTables.push(text.toLocaleUpperCase());
      });
    });
    await SLTGlobals.onlineWBSTables.sort();
    return await SLTGlobals.onlineWBSTables;
  }

  public async getListOfOnlineWBSTablesUnsorted(): Promise<string[]> {
    await this.onlineWBSTableNames.each(async onlineWBSTable => {
      await onlineWBSTable.getText().then(async text => {
        await SLTGlobals.onlineWBSTables.push(text);
      });
    });
    return await SLTGlobals.onlineWBSTables;
  }

  public async isStatusOfAWBSOnline(wbsName: string): Promise<boolean> {
    await browser.waitForAngular();
    const title = await wbsName;

    const wbsStatus = await element(
      by.xpath(
        "//div[@title='" +
          title +
          "']/following-sibling::div[@class='col-auto d-flex status']/descendant::div/descendant::span/child::i"
      )
    );
    const wbsStatusIndicator = await element(
      by.xpath("//div[@title='" + title + "']/following-sibling::div[@class='col-auto d-flex status']/descendant::div")
    );

    const statusText = await wbsStatus.getText();
    const statusIndicatorColor = await wbsStatusIndicator.getCssValue('background-color');

    if (
      statusText === jsonCommon.wbsStatus.online &&
      (statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgb.onlineWBS ||
        statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgba.onlineWBS)
    ) {
      return true;
    } else {
      try {
        if (
          statusText === jsonCommon.wbsStatus.offline &&
          (statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgb.offlineWBS ||
            statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgba.offlineWBS)
        ) {
          return false;
        }
      } catch (error) {}
    }
  }

  public async enableWBSTableSharingIfTheWBSIsNotYetShared(indexNumber: number) {
    const statusText = await this.wbsStatusText.get(indexNumber).getText();
    const statusIndicatorColor = await this.wbsStatusIndicator.get(indexNumber).getCssValue('background-color');

    if (
      statusText === jsonCommon.wbsStatus.offline &&
      (statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgb.offlineWBS ||
        statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgba.offlineWBS)
    ) {
      await this.clickEnableDisableWBSTableSharing(indexNumber);
    }
  }

  public async disableWBSTableSharingIfTheWBSIsCurrentlyOnline(indexNumber: number) {
    const statusText = await this.wbsStatusText.get(indexNumber).getText();
    const statusIndicatorColor = await this.wbsStatusIndicator.get(indexNumber).getCssValue('background-color');

    if (
      statusText === jsonCommon.wbsStatus.online &&
      (statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgb.onlineWBS ||
        statusIndicatorColor === jsonSystemLevelTableData.colorCodeRgba.onlineWBS)
    ) {
      await this.clickEnableDisableWBSTableSharing(indexNumber);
    }
  }

  public async isCantTakeWBSOfflineModalDisplayed(): Promise<boolean> {
    return await this.cantTakeWBSOfflineModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickOkButtonOnCantTakeWBSOfflineModal() {
    await browser.sleep(2000);

    try {
      const result = await this.cantTakeWBSOfflineModal.isDisplayed();

      if (result === true) {
        await this.cantTakeWBSOfflineModalOkButton.click();
      }
    } catch (error) {}
  }

  public async getCantTakeWBSOfflineModalTitle(): Promise<string> {
    return await this.cantTakeWBSOfflineModalTitle.getText();
  }

  public async getConfirmDeleteWBSHierarchyDialogTitle(): Promise<string> {
    return await this.wbsDeleteConfModalTitle.getText();
  }

  public async getCantDeleteWBSModalTitle(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.cantDeleteWBSModal, SystemLevelTablePage.timeout);
    return await this.cantDeleteWBSModalTitle.getText();
  }

  public async getCantTakeWBSOfflineModalDescription(): Promise<string> {
    return await this.cantTakeWBSOfflineModalDescription.getText();
  }

  public async getConfirmDeleteWBSHierarchyDialogDescription(): Promise<string> {
    return await this.wbsDeleteConfModalDescription.getText();
  }

  public async getCantDeleteWBSModalDescription(): Promise<string> {
    return await this.cantDeleteWBSModalDescription.getText();
  }

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.wbsTypeDeleteLabel.getText();
  }

  public async isWBSDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.wbsDeleteConfModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isTypeDeleteTextInputBorderBottomBlue(): Promise<boolean> {
    const result = await this.wbsTypeDeleteTextInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled(): Promise<boolean> {
    const result = await this.wbsDeleteConfModalOkButton.getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else {
      return false;
    }
  }

  public async getTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.wbsTypeDeleteTextInput.getAttribute('title');
  }

  public async clickCancelButtonConfirmDeleteWBSHierarchyModal() {
    try {
      const result = await this.wbsDeleteConfModal.isDisplayed();

      if (result === true) {
        await this.wbsDeleteConfModalCancelButton.click();
      }
    } catch (error) {}
  }

  public async getListOfWBSesUnderSystemTables(): Promise<string[]> {
    SLTGlobals.listOfWBSesUnderSLT = await new Array();
    await this.wbsTableNames.each(async wbs => {
      await wbs.getText().then(async text => {
        await SLTGlobals.listOfWBSesUnderSLT.push(text.toLocaleUpperCase());
      });
    });
    await SLTGlobals.listOfWBSesUnderSLT.sort();
    return await SLTGlobals.listOfWBSesUnderSLT;
  }

  public async isCantDeleteWBSModalDisplayed(): Promise<boolean> {
    return await this.cantDeleteWBSModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickOkButtonOnCantDeleteWBSModal() {
    await browser.sleep(2000);

    try {
      const result = await this.cantDeleteWBSModal.isDisplayed();

      if (result === true) {
        await this.cantDeleteWBSModalOkButton.click();
      }
    } catch (error) {}
  }
}
