import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { async } from "q";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";
import { protractor } from "protractor/built/ptor";

const jsonEstimateGridData = require('../testData/data.json');
const dragAndDrop = require('html-dnd').code;

export class EstimateGridPage {
  static timeout = 30000;

  addItems = element(by.xpath("//span[contains(text(),'+ ADD ITEMS')]"));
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
  wbsNodeLeftPaneBgColor = element.all(by.className("row h-100 align-items-center"));
  clItemRowMiddlePane = element.all(by.id("estimate-item-row"));
  clItemRowsInSelectedState = element.all(by.className("row cl-item-row cursor-pointer align-items-center highlight"));
  clItemCodeDesUnitMiddlePane = element.all(by.id("estimate-item-row-code-desc-unit"));
  clItemDescMiddlePane = element.all(by.id("estimate-item-row-description"));
  clDropdownAddEstItemDialog = element(by.id("addEstimateItemCostLibraries"));
  clDropdownListAddEstItemDialog = element(by.id("addEstimateItemCostLibrariesList"));
  clDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemCostLibrariesList'] li a"));
  wbsDropdownAddEstItemDialog = element(by.id("addEstimateItemWbsHierarchies"));
  wbsDropdownListAddEstItemDialog = element(by.id("addEstimateItemWbsHierarchiesList"));
  wbsDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemWbsHierarchiesList'] li a"));
  takeoffItemsPane = element(by.id("estimate-takeoff-items-card"));
  takeoffItemsCodeDesc = element.all(by.id("takeoff-item-row-code-desc"));
  takeoffItemsXIcon = element.all(by.css("div[id='takeoff-item-cancel-icon'] i"));
  wijimoLicenseCloseButton = element(by.xpath("//button[contains(text(), 'CLOSE')]"));

  public async clickAddItemsButton() {
    await this.addItems.click();
    await browserWaitUntilVisibilityOf(this.wbsItemCodeDesLeftPane.last(), EstimateGridPage.timeout);
    await browser.sleep(5000);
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
  };

  public async getTakeoffItemsCountFromHeader(): Promise<number> {
    const text = await this.takeoffItemsTitleAddEstDialog.getText();
    return EstimateGridGlobals.takeoffItemsCountFromHeader = await Number.parseInt(text.charAt(15));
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
    return await arr;
  };

  public async getCLItemDesFromMiddlePane() {
    const arr = await [];
    await this.clItemDescMiddlePane.each(async (item) => {
      await browser.actions().mouseMove(item);
      const description = await item.getText();
      await arr.push(description);
    });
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
    await browser.sleep(5000);
  };

  public async selectAWBSFromWBSDropDownListAddEstItemDialog(wbsName) {
    await this.clickWBSDropdownAddEstItemDialog();
    await this.wbsDropdownListItemsAddEstItemDialog.filter(async (wbs) => {
      const onlineWBS = await wbs.getText();
      return await onlineWBS === wbsName;
    }).click();
    await browser.sleep(5000);
  };

  public async clickExpandCollapseIconWBSPane(indexNumber: number) {
    await this.expandCollapseIconWBSTree.get(indexNumber).click();
  };

  public async isWBSNodeExpanded(indexNumber: number): Promise<boolean> {
    let result = await this.expandCollapseIconWBSTree.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickACLItemFromTheMiddlePane(indexNumber) {
    await this.clItemRowMiddlePane.get(indexNumber).click();
  };

  public async shiftClickACLItemFromTheMiddlePane(indexNumber) {
    await browser.actions().mouseMove(this.clItemRowMiddlePane.get(indexNumber)).keyDown(protractor.Key.SHIFT).click().keyUp(protractor.Key.SHIFT).perform();
  };

  public async ctrlClickACLItemFromTheMiddlePane(indexNumber) {
    await browser.actions().mouseMove(this.clItemRowMiddlePane.get(indexNumber)).keyDown(protractor.Key.CONTROL).click().keyUp(protractor.Key.CONTROL).perform();
  };

  public async multiSelectContiguousCLItemsFromTheMiddlePane(fromIndex: number, toIndex: number) {
    if (EstimateGridGlobals.clItemRowCountMiddlePane > 2) {
      await this.clickACLItemFromTheMiddlePane(fromIndex);
      await this.shiftClickACLItemFromTheMiddlePane(toIndex);
    }
    else {
      await console.log("There are only two CL items in the middle pane");
    };
  };

  public async multiSelectNonContiguousCLItemsFromTheMiddlePane(fromIndex: number, toIndex: number, incrementByValue: number = 2) {
    if (EstimateGridGlobals.clItemRowCountMiddlePane > 2) {
      for(let i = fromIndex; i <= toIndex; i += incrementByValue) {
        await this.ctrlClickACLItemFromTheMiddlePane(i);
      }
    }
    else {
      await console.log("There are only two CL items in the middle pane");
    };
  };

  public async isGivenListOfCLItemsSelected(fromIndex: number, toIndex: number, incrementByValue: number = 1): Promise<boolean> {
    let results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      let result = await this.clItemRowMiddlePane.get(i).getAttribute("class");
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    }
    return results.every(result => (result === true));
  };

  public async isGivenListOfCLItemsDeselected(fromIndex: number, toIndex: number, incrementByValue: number = 1): Promise<boolean> {
    let results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      let result = await this.clItemRowMiddlePane.get(i).getAttribute("class");
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    }
    return results.every(result => (result === true));
  };

  public async isALLTheCLItemsInTheMiddlePaneSelected(): Promise<boolean> {
    let results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async (item) => {
      let result = await item.getAttribute("class");
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    });
    return results.every(result => result === true);
  };

  public async isALLTheCLItemsInTheMiddlePaneDeselected(): Promise<boolean> {
    let results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async (item) => {
      let result = await item.getAttribute("class");
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    });
    return results.every(result => result === true);
  };

  public async downArrowSelection(key) {
    await this.clItemRowMiddlePane.each(async (item) => {
      item.sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_DOWN));
    });
  };

  public async upArrowSelection(key) {
    await this.getClItemsCountFromTheMiddlePane();
    await this.clickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane-1);
    for(let i = EstimateGridGlobals.clItemRowCountMiddlePane-1; i >= 0; i--) {
      await this.clItemRowMiddlePane.get(i).sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_UP))
    }
  };

  public async isACLItemSelectedInTheMiddlePane(indexNumber: number): Promise<boolean> {
    let result = await this.clItemRowMiddlePane.get(indexNumber).getAttribute("class");

    if (result === 'row cl-item-row cursor-pointer align-items-center highlight') {
      return true;
    }
    else {
      return false;
    }
  };

  public async getClItemsCountFromTheMiddlePane(): Promise<number> {
    return EstimateGridGlobals.clItemRowCountMiddlePane = await this.clItemRowMiddlePane.count();
  };

  public async dragAndDropSelectedCLItemsFromTheMiddlePane() {
    await this.getListOfCLItemsInSelectedState();
    await browser.executeScript(dragAndDrop, this.clItemRowsInSelectedState.first(), this.takeoffItemsPane);
  };

  public async getACLItemRowCodeDescFromLeftPane(indexNumber: number): Promise<string> {
    const text = await this.clItemRowMiddlePane.get(indexNumber).getText();
    const textAfterRemovingNewLine = await text.replace(/\n/g, " ");
    const result = await textAfterRemovingNewLine.split(" ");
    await result.pop();
    return await result.join(" ");
  };

  public async selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(indexNumber: number) {
    EstimateGridGlobals.clItemSelectedThroughDoubleClick = await this.getACLItemRowCodeDescFromLeftPane(indexNumber);
    await browser.actions().doubleClick(this.clItemRowMiddlePane.get(indexNumber)).perform();
  };

  public async dragAndDropACLItemFromTheMiddlePane(indexNumber: number) {
    EstimateGridGlobals.droppedCLItem = await this.getACLItemRowCodeDescFromLeftPane(indexNumber);
    await browser.executeScript(dragAndDrop, this.clItemRowMiddlePane.get(indexNumber), this.takeoffItemsPane);
  };

  public async getListOfCLItemsInSelectedState(): Promise<string[]> {
    EstimateGridGlobals.selectedCLItemsList = await [];
    await this.clItemRowsInSelectedState.each(async (row) => {
      const text = await row.getText();
      const textAfterRemovingNewLine = await text.replace(/\n/g, " ");
      const result = await textAfterRemovingNewLine.split(" ");
      await result.pop();
      await EstimateGridGlobals.selectedCLItemsList.push(result.join(" "));
    });
    return EstimateGridGlobals.selectedCLItemsList;
  };

  public async isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane(): Promise<boolean> {
    let result: boolean[] = [];
    await this.getSelectedMinorCodeFromLeftPane();
    await this.getListOfTakeOffItems();
    await console.log(EstimateGridGlobals.listOfTakeoffItems);
    await EstimateGridGlobals.listOfTakeoffItems.forEach(async (item, indexNumber) => {
      await result.push(item === EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.selectedCLItemsList[indexNumber]);
    });
    return result.every(result => result === true);
  };

  public async getSelectedMinorCodeFromLeftPane(): Promise<string> {
    const arr = await [];
    await this.wbsNodeLeftPaneBgColor.each(async (node) => {
      const bgColor = await node.getCssValue('background-color');
      if ((bgColor === jsonEstimateGridData.colorCodeRgb.selectedRowAddEstimateDialog) || (bgColor === jsonEstimateGridData.colorCodeRgba.selectedRowAddEstimateDialog)) {
        const text = await node.getText();
        await arr.push(text);
      };
    });
    EstimateGridGlobals.selectedWBSMinor = await arr[arr.length - 1];
    const result = await arr[arr.length - 1].split("-");
    EstimateGridGlobals.selectedWBSMinorCode = await result[0].trim();
    return await EstimateGridGlobals.selectedWBSMinorCode;
  };

  public async getTakeoffPaneItemCodeDesc(indexNumber: number): Promise<string> {
    const text = await this.takeoffItemsCodeDesc.get(indexNumber).getText();
    return await text.replace(/\n/g, " ").trim();
  };

  public async getListOfTakeOffItems(): Promise<string[]> {
    EstimateGridGlobals.listOfTakeoffItems = await [];
    await this.takeoffItemsCodeDesc.each(async (item) => {
      const text = await item.getText();
      const result = await text.replace(/\n/g, " ").trim();
      await EstimateGridGlobals.listOfTakeoffItems.push(result)
    });
    return EstimateGridGlobals.listOfTakeoffItems;
  };

  public async isXIconDisplayedForEveryTakeoffItem(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.takeoffItemsXIcon.each(async (icon) => {
      const result = await icon.isDisplayed();
      await results.push(result);
    });
    return await results.every(result => (result === true));
  };

  public async clickTakeoffItemsPaneHeader() {
    await this.takeoffItemsTitleAddEstDialog.click();
  };

  public async removeAllItemsFromTheTakeoffPane() {
    await this.getTakeoffItemsCountFromHeader();
    if (EstimateGridGlobals.takeoffItemsCountFromHeader >= 1) {
      await this.takeoffItemsXIcon.each(async (icon) => {
        await icon.click();
      });
    }
    await browser.sleep(2000);
  };

  public async isAWBSMinorDisplaysItsSelectedState(wbsMinorCodeDes: string): Promise<boolean> {
    const title = await wbsMinorCodeDes
    const wbsMinor = await element(by.xpath("//div[@title='" + title + "']/parent::div"));
    const bgColor = await wbsMinor.getCssValue('background-color');

    if ((bgColor === jsonEstimateGridData.colorCodeRgb.selectedRowAddEstimateDialog) || (bgColor === jsonEstimateGridData.colorCodeRgba.selectedRowAddEstimateDialog)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickWijimoLicenseCloseButton(): Promise<void> {
    try {

      let result = await this.wijimoLicenseCloseButton.isDisplayed();

      if (result === true) {
        await this.wijimoLicenseCloseButton.click();
      }

    } catch (error) {

    }
  };

}