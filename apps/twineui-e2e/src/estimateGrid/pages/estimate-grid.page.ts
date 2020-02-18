import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { async } from "q";


export class EstimateGridPage {
  static timeout = 30000;

  addItems = element(by.xpath("//span[contains(text(),'Add Items')]"));
  addEstimateItemDialog = element(by.id("dialog-add-item-estimate-modal"));
  addEstimateItemDialogTitle = element(by.id("add-estimate-items-title"));
  addEstimateItemDialogCancelButton = element(by.id("estimate-add-item-cancel-buttonButton"));
  selectedCLAddEstDialog = element(by.id("addEstimateItemCostLibrariesSel"));
  selectedWBSAddEstDialog = element(by.id("addEstimateItemWbsHierarchiesSel"));
  expandCollapseIconWBSTree = element.all(by.css("div[id='ExpandCollapseIcon'] i"));
  noItemsSelectedYetAddEstDialog = element(by.id("no-cl-items-selected"));
  takeoffItemsTitleAddEstDialog = element(by.id("takeoff-items-title"));
  wbsItemCodeDesLeftPane = element.all(by.id("estimate-wbs-item-code-description"));
  wbsItemRowLeftPane = element.all(by.id("estimate-wbs-item-row"));
  clDropdownAddEstItemDialog = element(by.id("addEstimateItemCostLibraries"));
  clDropdownListAddEstItemDialog = element(by.id("addEstimateItemCostLibrariesList"));
  clDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemCostLibrariesList'] li a"));
  wbsDropdownAddEstItemDialog = element(by.id("addEstimateItemWbsHierarchies"));
  wbsDropdownListAddEstItemDialog = element(by.id("addEstimateItemWbsHierarchiesList"));
  wbsDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemWbsHierarchiesList'] li a"))

  public async clickAddItemsButton() {
    await this.addItems.click();
    await browserWaitUntilVisibilityOf(this.wbsItemCodeDesLeftPane.last(), EstimateGridPage.timeout);
  };

  public async getSelectedCLNameAddEstItemDialog(): Promise<string> {
    return await this.selectedCLAddEstDialog.getText();
  };

  public async getSelectedWBSNameAddEstItemDialog(): Promise<string> {
    return await this.selectedWBSAddEstDialog.getText();
  };

  public async isWBSTreeInTheLeftPaneCollapsed(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.expandCollapseIconWBSTree.each(async (icon) => {
      const result = await icon.getAttribute("class");
      await results.push(result === "ticons ticons-chevron_right");
    });
    return await results.every(result => (result === true));
  };

  public async isMiddlePaneBlank(): Promise<boolean> {
    return await this.noItemsSelectedYetAddEstDialog.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isLeftPaneBlank(): Promise<boolean> {
    const count = await this.wbsItemCodeDesLeftPane.count();
    if (count === 0) {
      return true;
    }

    else {
      return false;
    }
  }

  public async getTakeoffItemsCountFromHeader(): Promise<number> {
    const text = await this.takeoffItemsTitleAddEstDialog.getText();
    return await Number.parseInt(text.charAt(15));
  };

  public async clickAddEstDialogCancelButton() {
    await this.addEstimateItemDialogCancelButton.click();
  };

  public async getWBSTreeItemCodeAndDesInCollapsedStateFromLeftPane() {
    const arr = await [];
    await this.wbsItemCodeDesLeftPane.each(async (item) => {
      await browser.actions().mouseMove(item);
      const codeDes = await item.getAttribute("title");
      await arr.push(codeDes);
    });
    await console.log(arr)
    return await arr;
  };

  public async clickCLDropdownAddEstItemDialog() {
    await this.clDropdownAddEstItemDialog.click();
  };

  public async clickWBSDropdownAddEstItemDialog() {
    await this.wbsDropdownAddEstItemDialog.click();
  };

  public async getCLDropdownListItemsAddEstItemDialog(): Promise<any> {
    const arr = await [];
    await this.clDropdownListItemsAddEstItemDialog.each(async (item) => {
      const text = await item.getText();
      await arr.push(text.toLocaleUpperCase());
    });
    return await arr;
  };

  public async getWBSDropdownListItemsAddEstItemDialog(): Promise<any> {
    return await this.wbsDropdownListAddEstItemDialog.getText();
  };

  public async selectACLFromCLDropDownListAddEstItemDialog(libraryName) {
    await this.clickCLDropdownAddEstItemDialog();
    await this.clDropdownListItemsAddEstItemDialog.filter(async (library) => {
      const onlineLibraryName = await library.getText();
      return await onlineLibraryName === libraryName;
    }).click();
    await browser.sleep(2000);
  };

  public async selectAWBSFromWBSDropDownListAddEstItemDialog(wbsName) {
    await this.clickWBSDropdownAddEstItemDialog();
    await this.wbsDropdownListItemsAddEstItemDialog.filter(async (wbs) => {
      const onlineWBS = await wbs.getText();
      return await onlineWBS === wbsName;
    }).click();
    await browser.sleep(2000);
  };
}