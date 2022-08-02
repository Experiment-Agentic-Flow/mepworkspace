import { element, by, browser, protractor, promise, Key } from 'protractor';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CostLibrariesServiceUtil } from '../../serviceHelper/cost-libraries-service-helper.util';
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';
import { SLTGlobals } from '../../globals/system-level-table-global';
import { EstimateWBSGlobals } from '../../globals/estimate-wbs-globals';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilElementIsClickable,
  waitForTextToBePresentInElement,
  waitForExpectedConditionsUsingAndOperator
} from '../../common/utils/browser-wait-helper.util';
import { async } from 'q';
import { WBSGlobals } from '../../globals/wbs-global';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { CLCreationGlobals } from '../../globals/cost-library-creation-global';

const costLibrariesServiceUtil = new CostLibrariesServiceUtil();
const wbsServiceUtil = new WBSServiceUtil();

const jsonAddEstimateItemDialogData = require('../testData/add-estimate-item-dialog-data.json');
const jsonCommon = require('../../common/testData/data.json');

const dragAndDrop = require('html-dnd').code;

export class AddEstimateItemDialogPage {
  static timeout = 30000;

  addEstimateItemDialog = element(by.id('dialog-add-item-estimate-modal'));
  addEstimateItemDialogTitle = element(by.id('add-estimate-items-title'));
  selectedCLDropdownValue = element(by.id('addEstimateItemCostLibrariesSel'));
  selectedWBSDropdownValue = element(by.id('addEstimateItemWbsHierarchiesSel'));
  clDropdown = element(by.id('addEstimateItemCostLibraries'));
  wbsDropdown = element(by.id('addEstimateItemWbsHierarchies'));
  clDropdownList = element(by.id('addEstimateItemCostLibrariesList'));
  wbsDropdownList = element(by.id('addEstimateItemWbsHierarchiesList'));
  clDropdownListItems = element.all(by.css("ul[id='addEstimateItemCostLibrariesList'] li a"));
  wbsDropdownListItems = element.all(by.css("ul[id='addEstimateItemWbsHierarchiesList'] li a"));
  noWBSAvailable = element(by.xpath("//span[contains(text(),'No WBS available')]"));
  wbsItemCodeDesLeftPane = element.all(by.id('estimate-wbs-item-code-description'));
  wbsNodeLeftPaneBgColor = element.all(by.className('row h-100 align-items-center'));
  expandCollapseIconWBSTree = element.all(by.css("div[id='ExpandCollapseIcon'] i"));
  noWbsItemsSelectedLeftPane = element(by.id('no-wbs-items-selected'));
  noItemsSelectedYetMiddlePane = element(by.id('no-cl-items-selected'));
  clItemRowMiddlePane = element.all(by.id('estimate-item-row'));
  clItemDescMiddlePane = element.all(by.id('estimate-item-row-description'));
  clItemCodeMiddlePane = element.all(by.id('estimate-item-row-code'));
  clItemRowsInSelectedState = element.all(by.className('row cl-item-row cursor-pointer align-items-center highlight'));
  takeoffPane = element(by.id('estimate-takeoff-items-card'));
  takeoffItemDescription = element.all(by.css("input[placeholder='Provide a brief description...']"));
  takeoffItemDescriptionBar = element.all(
    by.css("div [id = 'takeoff-item-row-description']  [class='text-input-div-medium text-input-div-noborder']")
  );
  descriptionError = element.all(by.className('speech-bubble speech-bubble-overlay'));
  takeoffPaneTitle = element(by.id('Takeoff-items-title'));
  takeoffItemsXIcon = element.all(by.css("div[id='takeoff-item-cancel-icon'] i"));
  takeoffItemCode = element.all(by.id('Takeoff-item-row-code'));
  takeoffItemRow = element.all(by.id('takeoff-item-row'));
  addButton = element(by.id('estimate-add-item-add-buttonButton'));
  cancelButton = element(by.id('estimate-add-item-cancel-buttonButton'));
  addAttributeButton = element(by.css("div[class='col-auto title add-attributes-title']"));
  attributeRowTitle = element.all(by.css("div[id*='Title']"));
  addAttributeListBox = element(by.id('attribute-choices'));
  addAttributesListItems = element.all(by.css("div[id*='attribute-choice-'] div"));
  addAttributeSectionHeader = element(by.css("div[class='col title attributes-title']"));
  addAttributeChevronIcon = element.all(by.css("div[class='col-1 attribute-chevron-icon'] i"));
  addAttributeDeleteIcon = element.all(by.className('ticons ticons-delete attribute-delete-icon'));
  wbsTypeDropDownTextInput = element.all(by.css("input[id*='FilterText']"));
  attributeBreadCrumb = element.all(by.css("a[class='attribute-breadcrumb row']"));
  wbsTypeDropDownListItems = element.all(by.className('attribute-drill-wbs-item row'));
  wbsCollapseStateTitle = element.all(by.className('attribute-type col-auto'));
  takeoffItemDuplicateIcon = element.all(by.id('takeoff-item-duplicate-icon'));
  duplicateButtonDuplicateTakeoffItemModal = element(by.id('ok-duplicateItemButton'));
  duplicateTakeoffItemModal = element(by.id('dialog-duplicateItem'));
  duplicateTakeoffItemModalTitle = element(by.id('title-duplicateItem'));
  duplicateTakeoffItemSpinnerControlTextInput = element(by.css("input[id='logic-duplicateItem']"));
  duplicateTakeoffItemSpinnerControlTextInputBar = element(by.id('logic-duplicateItemBar'));
  duplicatePlusSpinner = element(by.className('ticons ticons-add plus-minus-icon'));
  duplicateMinusSpinner = element(by.className('ticons ticons-subtract plus-minus-icon'));
  cancelButtonDuplicateTakeoffItemModal = element(by.id('cancel-duplicateItemButton'));
  duplicateTakeoffItemSpinnerControlTextInputError = element(by.id('logic-duplicateItemError'));
  searchTextInput = element.all(by.id('searchTextInput'));
  clearSearchIcon = element(by.className('ticons ticons-clear'));
  searchTextInputBar = element.all(by.id('searchTextInputBar'));
  searchDropDownList = element(by.className('dropdown-menu dropdown-list show'));
  searchResults = element.all(
    by.css("[class='dropdown-submenu'] div a[class='dropdown-item useEllipses centerVertical item-height']")
  );
  suggestedHeadingsSearchDropdown = element.all(
    by.xpath("//a[@title='Headings']//following-sibling::div[@class='dropdown-submenu']//child::div//child::a")
  );
  suggestedItemsSearchDropdown = element.all(
    by.xpath(
      "//a[@title='Items']//following-sibling::div[@class='dropdown-submenu']//child::div//child::a[@class='dropdown-item useEllipses centerVertical item-height']"
    )
  );
  wbsMinorToWhichEachSuggestedItemBelongTo = element.all(
    by.xpath(
      "//a[@title='Items']//following-sibling::div[@class='dropdown-submenu']//child::div//child::a[@class='dropdown-item useEllipses centerVertical item-height field-disabled']"
    )
  );
  searchButton = element(by.id('estimate-add-item-search-barButton'));
  sectionHeadersSearchDropdownList = element.all(
    by.className('dropdown-item useEllipses centerVertical item-height header')
  );
  noMatchesFound = element(by.className('dropdown-Row dropdown-menuheight field-disabled'));
  browseDropdown = element(by.id('addEstimateItemBrowseButton'));
  browseDropdownList = element(by.id('addEstimateItemBrowseList'));
  browseDropdownListItems = element.all(by.css("ul[id='addEstimateItemBrowseList'] li a"));


  public async isAddDialogDisplayed(): Promise<boolean> {
    return await this.addEstimateItemDialog.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getSelectedCLNameAddEstItemDialog(): Promise<string> {
    return (AddEstimateItemDialogGlobals.selectedCLDropdownValue = await this.selectedCLDropdownValue.getText());
  }

  public async getCLItemsAttributedToASelectedMinor() {
    const dialogTitle = await this.getDialogTitle();
    if (dialogTitle === jsonAddEstimateItemDialogData.dialogTitle) {
      await this.getSelectedCLNameAddEstItemDialog();
    }
    await this.getSelectedWBSNameAddEstItemDialog();
    await this.getSelectedMinorCodeFromLeftPane();
    if (dialogTitle === jsonAddEstimateItemDialogData.dialogTitle) {
      await costLibrariesServiceUtil.getCLItemsAttributedToAWBS(
        AddEstimateItemDialogGlobals.selectedCLDropdownValue,
        AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
        AddEstimateItemDialogGlobals.selectedWBSMinorCode
      );
    } else {
      await costLibrariesServiceUtil.getCLItemsAttributedToAWBS(
        CLCreationGlobals.costLibraryName,
        AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
        AddEstimateItemDialogGlobals.selectedWBSMinorCode
      );
    }
  }

  public async clickCLDropdown() {
    await this.clDropdown.click();
  }

  public async clickBrowseDropdown() {
    await this.browseDropdown.click();
  }

  public async clickWBSDropdown() {
    await this.wbsDropdown.click();
  }

  public async getCLDropdownListItems(): Promise<string[]> {
    const arr = await [];
    await this.clDropdownListItems.each(async item => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    });
    return await arr;
  }

  public async getWBSDropdownListItems(): Promise<string> {
    return await this.wbsDropdownListItems.getText();
  }

  public async isCLDropdownListDisplayed(): Promise<boolean> {
    return await this.clDropdownList.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isBrowseDropdownListDisplayed(): Promise<boolean> {
    return await this.browseDropdownList.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async selectAChoiceFromBrowseDropDownList(browseBy: string) {
    const result = await this.isBrowseDropdownListDisplayed();
    if (result === false) {
      await this.clickBrowseDropdown();
    }
    await this.browseDropdownListItems
      .filter(async option => {
        const browseByOptionText = await option.getText();
        return browseByOptionText === browseBy;
      })
      .click();
  }

  public async selectACLFromCLDropDownList(libraryName) {
    const result = await this.clDropdownList.isDisplayed();
    if (result === false) {
      await this.clickCLDropdown();
    }
    await this.clDropdownListItems
      .filter(async library => {
        const onlineLibraryName = await library.getText();
        return (await onlineLibraryName) === libraryName;
      })
      .click();
    const value: boolean = await this.isNoWBSAvailableWatermarkDisplayedInTheSelectedDropdown();
    if (value !== true) {
      await browserWaitUntilElementIsClickable(this.wbsDropdown, AddEstimateItemDialogPage.timeout);
    }
  }

  public async getDialogTitle(): Promise<string> {
    return await this.addEstimateItemDialogTitle.getText();
  }

  public async selectAWBSFromWBSDropDownList(wbsName: string) {
    const result = await this.wbsDropdownList.isDisplayed();
    if (result === false) {
      await this.clickWBSDropdown();
    }
    await this.wbsDropdownListItems
      .filter(async wbs => {
        const onlineWBS = await wbs.getText();
        return (await onlineWBS) === wbsName;
      })
      .click();
    const dialogTitle = await this.getDialogTitle();
    if (dialogTitle === jsonAddEstimateItemDialogData.dialogTitle) {
      await browserWaitUntilElementIsClickable(this.clDropdown, AddEstimateItemDialogPage.timeout);
    }
  }

  public async getSelectedWBSNameAddEstItemDialog(): Promise<string> {
    return (AddEstimateItemDialogGlobals.selectedWBSDropdownValue = await this.selectedWBSDropdownValue.getText());
  }

  public async isNoWBSAvailableWatermarkDisplayedInTheSelectedDropdown(): Promise<boolean> {
    return await this.noWBSAvailable.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isWBSTreeInTheLeftPaneCollapsed(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.expandCollapseIconWBSTree.each(async icon => {
      const result = await icon.getAttribute('class');
      await results.push(result === 'ticons ticons-chevron_right');
    });
    return await results.every(result => result === true);
  }

  public async isLeftPaneBlank(): Promise<boolean> {
    return await this.noWbsItemsSelectedLeftPane.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isAWBSMinorDisplaysItsSelectedState(wbsMinorCodeDes: string): Promise<boolean> {
    const title = await wbsMinorCodeDes;
    const wbsMinor = await element(by.xpath("//div[@title='" + title + "']/parent::div"));
    const bgColor = await wbsMinor.getCssValue('background-color');

    if (
      bgColor === jsonAddEstimateItemDialogData.colorCodeRgb.selectedItemRow ||
      bgColor === jsonAddEstimateItemDialogData.colorCodeRgba.selectedItemRow
    ) {
      return true;
    } else {
      return false;
    }
  }

  public async isMiddlePaneBlank(): Promise<boolean> {
    return await this.noItemsSelectedYetMiddlePane.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getCodeAndDescriptionOfWBSTreeInCollapsedState() {
    const arr = [];
    await this.wbsItemCodeDesLeftPane.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const codeDes = await item.getAttribute('title');
      console.log(codeDes);
      arr.push(codeDes);
    });
    return arr.sort();
  }

  public async clickExpandCollapseIconLeftPane(indexNumber: number) {
    await this.expandCollapseIconWBSTree.get(indexNumber).click();
  }

  public async isWBSNodeExpanded(indexNumber: number): Promise<boolean> {
    const result = await this.expandCollapseIconWBSTree.get(indexNumber).getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async getSelectedMinorCodeFromLeftPane(): Promise<string> {
    const arr = await [];
    await this.wbsNodeLeftPaneBgColor.each(async node => {
      const bgColor = await node.getCssValue('background-color');
      if (
        bgColor === jsonAddEstimateItemDialogData.colorCodeRgb.selectedItemRow ||
        bgColor === jsonAddEstimateItemDialogData.colorCodeRgba.selectedItemRow
      ) {
        const text = await node.getText();
        await arr.push(text);
      }
    });
    AddEstimateItemDialogGlobals.highlightedWBSHierarchy = arr;
    AddEstimateItemDialogGlobals.selectedWBSMinor = await arr[arr.length - 1];
    const result = await arr[arr.length - 1].split('-');
    AddEstimateItemDialogGlobals.selectedWBSMinorCode = await result[0].trim();
    return await AddEstimateItemDialogGlobals.selectedWBSMinorCode;
  }

  public async getItemCodeDescFromMiddlePane(indexNumber: number): Promise<string> {
    const text = await this.clItemRowMiddlePane.get(indexNumber).getText();
    const textAfterRemovingNewLine = await text.replace(/\n/g, ' ');
    const result = await textAfterRemovingNewLine.split(' ');
    if (result.length > 1) {
      await result.pop();
    }
    return await result.join(' ');
  }

  public async selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(indexNumber: number) {
    AddEstimateItemDialogGlobals.itemSelectedViaDoubleClick = await this.getItemCodeDescFromMiddlePane(indexNumber);
    await browser
      .actions()
      .doubleClick(this.clItemRowMiddlePane.get(indexNumber))
      .perform();
  }

  public async getCLItemDesFromMiddlePane() {
    const arr = [];
    await this.clItemDescMiddlePane.each(async item => {
      browser.actions().mouseMove(item);
      const description = await item.getText();
      arr.push(description);
    });
    return arr;
  }

  public async getCLItemCodesFromMiddlePane() {
    const arr = await [];
    await this.clItemCodeMiddlePane.each(async item => {
      await browser.actions().mouseMove(item);
      const code = await item.getText();
      await arr.push(code);
    });
    return await arr;
  }

  public async getItemRowsCountFromTheMiddlePane(): Promise<number> {
    return (AddEstimateItemDialogGlobals.itemRowsCountMiddlePane = await this.clItemRowMiddlePane.count());
  }

  public async clickAnItemFromTheMiddlePane(indexNumber) {
    await browserWaitUntilElementIsClickable(
      this.clItemRowMiddlePane.get(indexNumber),
      AddEstimateItemDialogPage.timeout
    );
    await this.clItemRowMiddlePane.get(indexNumber).click();
  }

  public async holdShiftKeyAndClickAnItemInTheMiddlePane(indexNumber) {
    await browser
      .actions()
      .mouseMove(this.clItemRowMiddlePane.get(indexNumber))
      .keyDown(protractor.Key.SHIFT)
      .click()
      .keyUp(protractor.Key.SHIFT)
      .perform();
  }

  public async selectContiguousItemsFromTheMiddlePane(fromIndex: number, toIndex: number) {
    await browserWaitUntilVisibilityOf(this.clItemRowMiddlePane.first(), AddEstimateItemDialogPage.timeout);
    if (AddEstimateItemDialogGlobals.itemRowsCountMiddlePane > 2) {
      await this.clickAnItemFromTheMiddlePane(fromIndex);
      await this.holdShiftKeyAndClickAnItemInTheMiddlePane(toIndex);
    } else {
      await console.log('There are only two CL items in the middle pane');
    }
  }

  public async selectNonContiguousCLItemsFromTheMiddlePane(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 2
  ) {
    if (AddEstimateItemDialogGlobals.itemRowsCountMiddlePane > 2) {
      for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
        await this.holdCtrlKeyAndClickAnItemInTheMiddlePane(i);
      }
    } else {
      await console.log('There are only two CL items in the middle pane');
    }
  }

  public async selectItemsInTheMiddlePaneViaArrowDownKey(key) {
    await this.clItemRowMiddlePane.each(async item => {
      item.sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_DOWN));
    });
  }

  public async selectItemsInTheMiddlePaneViaArrowUpKey(key) {
    await this.getItemRowsCountFromTheMiddlePane();
    await this.clickAnItemFromTheMiddlePane(AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1);
    for (let i = AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1; i >= 0; i--) {
      await this.clItemRowMiddlePane.get(i).sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_UP));
    }
  }

  public async isGivenListOfCLItemsSelected(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 1
  ): Promise<boolean> {
    const results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      const result = await this.clItemRowMiddlePane.get(i).getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    }
    return results.every(result => result === true);
  }

  public async isGivenListOfCLItemsDeselected(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 1
  ): Promise<boolean> {
    const results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      const result = await this.clItemRowMiddlePane.get(i).getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    }
    return results.every(result => result === true);
  }

  public async isItemSelectedInTheMiddlePane(indexNumber: number): Promise<boolean> {
    const result = await this.clItemRowMiddlePane.get(indexNumber).getAttribute('class');

    if (result === 'row cl-item-row cursor-pointer align-items-center highlight') {
      return true;
    } else {
      return false;
    }
  }

  public async isAllTheItemsInTheMiddlePaneDeselected(): Promise<boolean> {
    const results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async item => {
      const result = await item.getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    });
    return results.every(result => result === true);
  }

  public async isAllTheItemsInTheMiddlePaneSelected(): Promise<boolean> {
    const results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async item => {
      const result = await item.getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    });
    return results.every(result => result === true);
  }

  public async holdCtrlKeyAndClickAnItemInTheMiddlePane(indexNumber) {
    await browser
      .actions()
      .mouseMove(this.clItemRowMiddlePane.get(indexNumber))
      .keyDown(protractor.Key.CONTROL)
      .click()
      .keyUp(protractor.Key.CONTROL)
      .perform();
  }

  public async getListOfItemsInTheSelectedStateFromTheMiddlePane(): Promise<string[]> {
    AddEstimateItemDialogGlobals.selectedItemsListMiddlePane = await [];
    await this.clItemRowsInSelectedState.each(async row => {
      const text = await row.getText();
      const textAfterRemovingNewLine = await text.replace(/\n/g, ' ');
      const result = await textAfterRemovingNewLine.split(' ');
      await result.pop();
      await AddEstimateItemDialogGlobals.selectedItemsListMiddlePane.push(result.join(' '));
    });
    return AddEstimateItemDialogGlobals.selectedItemsListMiddlePane;
  }

  public async dragAndDropSelectedItemsIntoTakeoffPane() {
    await this.getListOfItemsInTheSelectedStateFromTheMiddlePane();
    await browser.executeScript(dragAndDrop, this.clItemRowsInSelectedState.first(), this.takeoffPane);
  }

  public async dragAndDropAnItemIntoTakeoffPane(indexNumber: number) {
    AddEstimateItemDialogGlobals.droppedCLItem = await this.getItemCodeDescFromMiddlePane(indexNumber);
    await browser.executeScript(dragAndDrop, this.clItemRowMiddlePane.get(indexNumber), this.takeoffPane);
  }

  public async getTakeoffItemsCountFromHeader(): Promise<number> {
    const text = await this.takeoffPaneTitle.getText();
    return (AddEstimateItemDialogGlobals.takeoffItemsCountFromHeader = await Number.parseInt(
      text.substring(text.lastIndexOf('(') + 1, text.lastIndexOf(')')),
      10
    ));
  }

  public async clickOnTakeoffPaneHeader() {
    await this.takeoffPaneTitle.click();
  }

  public async getListOfItemsInTheMiddlePane(): Promise<string[]> {
    AddEstimateItemDialogGlobals.listOfItemsInTheMiddlePane = await [];
    await this.clItemDescMiddlePane.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const desc = await item.getText();
      await AddEstimateItemDialogGlobals.listOfItemsInTheMiddlePane.push(desc);
    });
    return AddEstimateItemDialogGlobals.listOfItemsInTheMiddlePane;
  }

  public async getListOfItemsInTheTakeoffPane(): Promise<string[]> {
    AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane = await [];
    await this.getTakeoffItemsCountFromHeader();
    for (let i = 0; i < AddEstimateItemDialogGlobals.takeoffItemsCountFromHeader; i++) {
      const takeoffItemCodeDescription = await this.getTakeoffItemCodeDesc(i);
      await AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane.push(takeoffItemCodeDescription);
    }
    return AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane;
  }

  public async isAllTheSelectedItemsAddedToTheTakeoffPane(): Promise<boolean> {
    const results: boolean[] = [];
    await this.getSelectedMinorCodeFromLeftPane();
    await this.getListOfItemsInTheTakeoffPane();
    await AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane.forEach(async (item, indexNumber) => {
      await results.push(
        item ===
          AddEstimateItemDialogGlobals.selectedWBSMinorCode +
            ':' +
            AddEstimateItemDialogGlobals.selectedItemsListMiddlePane[indexNumber]
      );
    });
    return results.every(result => result === true);
  }

  public async getTakeoffItemCodeDesc(indexNumber: number): Promise<string> {
    const codeText = await this.takeoffItemCode.get(indexNumber).getText();
    const descText = await this.takeoffItemDescription.get(indexNumber).getAttribute('title');
    const result = codeText + ' ' + descText;
    return await result.replace(/\n/g, '').trim();
  }

  public async getTakeoffItemDescription(indexNumber: number): Promise<string> {
    return (AddEstimateItemDialogGlobals.takeoffItemDescription = await this.takeoffItemDescription
      .get(indexNumber)
      .getAttribute('title'));
  }

  public async doubleClickTakeoffItemDescriptionField(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.takeoffItemDescription.get(indexNumber))
      .perform();
  }

  public async singleClickTakeoffItemDescriptionField(indexNumber: number) {
    await this.takeoffItemDescription.get(indexNumber).click();
  }

  public async singleClickTakeoffItem(indexNumber: number) {
    await this.takeoffItemCode.get(indexNumber).click();
  }

  public async clickDuplicateIconByTakeoffItemIndex(indexNumber: number) {
    await this.takeoffItemDuplicateIcon.get(indexNumber).click();
  }

  public async duplicateATakeoffItem(takeoffItemIndex: number, numberOfDuplicatesToBeCreated: number) {
    await this.clickDuplicateIconByTakeoffItemIndex(takeoffItemIndex);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE, numberOfDuplicatesToBeCreated);
    await this.clickDuplicateButtonTakeoffItemDuplicateModal();
  }

  public async clickDuplicateButtonTakeoffItemDuplicateModal() {
    await this.duplicateButtonDuplicateTakeoffItemModal.click();
  }

  public async isDuplicatedTakeoffItemsAddedToTheBottomOfTheTakeoffPane(
    takeoffItemsCountBeforeCreatingDuplicates: number,
    duplicatedItemCodeDes: string
  ): Promise<boolean> {
    const results: boolean[] = await [];
    for (
      let i = takeoffItemsCountBeforeCreatingDuplicates;
      i <= AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane.length - 1;
      i++
    ) {
      await results.push(AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane[i] === duplicatedItemCodeDes);
    }
    return await results.every(result => result === true);
  }

  public async clearTakeoffItemDescriptionField(indexNumber: number) {
    await this.getTakeoffItemDescription(indexNumber);
    await this.doubleClickTakeoffItemDescriptionField(indexNumber);
    for (let i = AddEstimateItemDialogGlobals.takeoffItemDescription.length; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async isTakeoffItemDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.takeoffItemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isTakeoffItemDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.takeoffItemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterValueIntoTakeoffItemDescriptionField(indexNumber, name: string = generateUniqueName(4)) {
    await this.takeoffItemDescription.get(indexNumber).sendKeys(name);
  }

  public async editTakeoffItemDescription(indexNumber: number, name: string = generateUniqueName(4)) {
    try {
      const result = await this.takeoffItemDescription.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.clearTakeoffItemDescriptionField(indexNumber);
        await this.enterValueIntoTakeoffItemDescriptionField(indexNumber, name);
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(protractor.Key.TAB);
        await this.getTakeoffItemDescription(indexNumber);
      }
    } catch (error) {}
  }

  public async getTakeoffItemDescriptionErrorString(indexNumber: number): Promise<string> {
    return await this.descriptionError.get(indexNumber).getText();
  }

  public async getListOfTakeoffItemDescriptions(): Promise<string[]> {
    AddEstimateItemDialogGlobals.listOfTakeoffItemDescription = await [];
    await this.takeoffItemDescription.each(async item => {
      const text = await item.getAttribute('title');
      // const result = await text.replace(/\n/g, " ").trim();
      await AddEstimateItemDialogGlobals.listOfTakeoffItemDescription.push(text);
    });
    return AddEstimateItemDialogGlobals.listOfTakeoffItemDescription;
  }

  public async isXIconDisplayedForEachTakeoffItem(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.takeoffItemsXIcon.each(async icon => {
      const result = await icon.isDisplayed();
      await results.push(result);
    });
    return await results.every(result => result === true);
  }

  public async removeAllItemsFromTheTakeoffPane() {
    await this.getTakeoffItemsCountFromHeader();
    if (AddEstimateItemDialogGlobals.takeoffItemsCountFromHeader >= 1) {
      await this.takeoffItemsXIcon.each(async icon => {
        await icon.click();
      });
    }
  }

  public async isAddButtonEnabled(): Promise<boolean> {
    return await this.addButton.isEnabled();
  }

  public async isCancelButtonEnabled(): Promise<boolean> {
    return await this.cancelButton.isEnabled();
  }

  public async clickAddButton() {
    await this.addButton.click();
  }

  public async clickCancelButton() {
    try {
      const result = await this.cancelButton.isDisplayed();

      if (result === true) {
        await this.cancelButton.click();
      }
    } catch (error) {}
  }

  public async selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid() {
    await this.getItemRowsCountFromTheMiddlePane();
    await this.selectContiguousItemsFromTheMiddlePane(0, AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await this.clickAddButton();
  }

  public async selectAnItemInTakeoffPane(indexNumber: number) {
    await this.takeoffItemCode.get(indexNumber).click();
  }

  public async clickAddAttributesButton() {
    await this.addAttributeButton.click();
  }

  public async constructAListOfOnlineSystemWBSesAndEstimateWBSes(): Promise<string[]> {
    AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesList = await SLTGlobals.onlineWBSTables.concat(
      EstimateWBSGlobals.listOfEstimateWBSNames
    );
    return await AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesList.sort();
  }

  public async isAddAttributeListBoxDisplayed(): Promise<boolean> {
    return await this.addAttributeListBox.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getAddAttributeDropdownListItems(): Promise<string[]> {
    AddEstimateItemDialogGlobals.listOfAddAttributeChoices = new Array();
    await this.addAttributesListItems.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const attr = await item.getText();
      await AddEstimateItemDialogGlobals.listOfAddAttributeChoices.push(attr);
    });
    return await AddEstimateItemDialogGlobals.listOfAddAttributeChoices.sort();
  }

  public async isCheckMarkDisplayedForSelectedAttribute(choice: string) {
    const checkMark = await element(
      by.xpath(
        "//div[contains(@class,'col attribute-name float')][contains(text(),'" +
          choice +
          "')]//parent::div[contains(@id,'attribute-choice-')]//child::div//child::i"
      )
    );
    return await checkMark.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async selectAnAttributeFromAttributesList(attrName: string) {
    const result = await this.addAttributeListBox.isDisplayed();
    if (result === false) {
      await this.clickAddAttributesButton();
    }
    await this.addAttributesListItems
      .filter(async wbs => {
        const wbsText = await wbs.getText();
        return (await wbsText) === attrName;
      })
      .click();
    AddEstimateItemDialogGlobals.selectedAttribute = await attrName;
  }

  public async isSelectedAttributeAddedToTheAddAttributesSection(wbsAttribute: string): Promise<boolean> {
    const elementId = wbsAttribute + 'Title';
    const elem = await element(by.css("div[id='" + elementId + "']"));
    return await elem.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getAttributesCountFromHeader(): Promise<number> {
    const text = await this.addAttributeSectionHeader.getText();
    return (AddEstimateItemDialogGlobals.attributeItemsCountFromHeader = Number.parseInt(
      text.substring(text.lastIndexOf('(') + 1, text.lastIndexOf(')')),
      10
    ));
  }

  public async isNewlyAddedWBSAttributeRowExpanded(): Promise<boolean> {
    const chevronIcon = element(
      by.xpath(
        "//div[contains(@id,'" +
          AddEstimateItemDialogGlobals.selectedAttribute +
          "')]//child::div[@class='col-1 attribute-chevron-icon']//child::i"
      )
    );
    const result = await chevronIcon.getAttribute('class');
    if (result === 'ticons ticons-chevron_down chevron') {
      return true;
    } else {
      return false;
    }
  }

  public async isWBSTypeDropdownListDisplayed(wbsAttribute: string = AddEstimateItemDialogGlobals.selectedAttribute) {
    const elementId = (await wbsAttribute) + 'WbsList';
    const elem = element(by.css("ul[id='" + elementId + "']"));
    return await elem.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isDeleteIconDisplayedForNewlyAddedAttribute(): Promise<boolean> {
    const deleteIcon = element(
      by.xpath(
        "//div[contains(@id,'" +
          AddEstimateItemDialogGlobals.selectedAttribute +
          "')]//child::div[@class='attribute-delete-icon']//child::i"
      )
    );
    return await deleteIcon.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isItemSelectedInTakeoffPane(index: number): Promise<boolean> {
    const result = await this.takeoffItemRow.get(index).getCssValue('background-color');
    if (result === jsonAddEstimateItemDialogData.colorCodeRgb.selectedTakeoffItemRow) {
      return true;
    } else if (result === jsonAddEstimateItemDialogData.colorCodeRgba.selectedTakeoffItemRow) {
      return true;
    } else {
      return false;
    }
  }

  public async clickWBSTypeDropDownFilterTextInput(wbsAttribute: string) {
    const elementId = wbsAttribute + 'FilterText';
    const elem = await element(by.css("input[id='" + elementId + "']"));
    await elem.click();
  }

  public async isWBSTypeDropdownTextInputBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.wbsTypeDropDownTextInput.get(indexNumber).getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterSearchTermIntoWBSTypeDropdownTextInput(wbsAttribute: string, searchTerm: string) {
    const elementId = (await wbsAttribute) + 'FilterText';
    const elem = await element(by.css("input[id='" + elementId + "']"));
    await elem.sendKeys(searchTerm);
  }

  public async clearWBSTypeDropDownFilterTextInput(wbsAttribute: string) {
    await this.clickWBSTypeDropDownFilterTextInput(wbsAttribute);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async editWBSTypeDropDownFilterTextInput(wbsAttribute: string, value: string) {
    await this.clearWBSTypeDropDownFilterTextInput(wbsAttribute);
    await this.enterSearchTermIntoWBSTypeDropdownTextInput(wbsAttribute, value);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  }

  public async getWBSTypeDropdownFilterTextInput(wbsAttribute: string): Promise<string> {
    const elementId = (await wbsAttribute) + 'FilterText';
    const elem = await element(by.css("input[id='" + elementId + "']"));
    return await elem.getText();
  }

  public async isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(
    wbsAttribute: string,
    searchTerm: string
  ): Promise<boolean> {
    const results: boolean[] = await [];
    const listItems = await this.getWBSTypeDropDownListItems(wbsAttribute);
    for (const listItem of listItems) {
      if (listItem !== jsonCommon.wbsTypeDropDown.unassignedText) {
        await results.push(
          listItem.toString().includes(searchTerm) ||
            listItem.toString().includes(searchTerm.toLocaleUpperCase()) ||
            listItem.toString().includes(searchTerm.toLocaleLowerCase())
        );
      }
    }
    return await results.every(result => result === true);
  }

  public async getWBSTypeDropDownListItems(wbsAttribute: string): Promise<string[]> {
    const arr = await [];
    const elementId = (await wbsAttribute) + 'WbsList';
    const elem = element.all(by.css("ul[id='" + elementId + "'] li"));
    await elem.each(async field => {
      await browser.driver
        .actions()
        .mouseMove(field)
        .perform();
      const text = await field.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async selectAWorkBreakdownSuggestionFromWBSTypeDropdown(indexNumber: number) {
    await this.wbsTypeDropDownListItems.get(indexNumber).click();
  }

  public async getNameOfTheDropdownItem(indexNumber: number) {
    await this.wbsTypeDropDownListItems.get(indexNumber).getText();
  }

  public async getSelectedWorkBreakdownChoiceFromBreadcrumb(indexNumber: number): Promise<string> {
    return (AddEstimateItemDialogGlobals.attributeBreadCrumb = await this.attributeBreadCrumb
      .get(indexNumber)
      .getText());
  }

  public async clickSelectedWorkBreakdownChoiceBreadCrumb(indexNumber: number) {
    await this.attributeBreadCrumb.get(indexNumber).click();
  }

  public async isBreadCrumbDisplayed(indexNumber: number): Promise<Boolean> {
    return await this.attributeBreadCrumb
      .get(indexNumber)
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

  public async clickWBSAttributeRowChevronIcon() {
    const chevronIcon = element(
      by.xpath(
        "//div[contains(@id,'" +
          AddEstimateItemDialogGlobals.selectedAttribute +
          "')]//child::div[@class='col-1 attribute-chevron-icon']//child::i"
      )
    );
    await chevronIcon.click();
  }

  public async getWBSAttributeTitleCollapsedState(indexNumber: number): Promise<string> {
    return await this.wbsCollapseStateTitle.get(indexNumber).getAttribute('title');
  }

  public async clickWBSAttributeRowByIndex(indexNumber: number) {
    await this.wbsCollapseStateTitle.get(indexNumber).click();
  }

  public async clickTrashIconWBSAttributeByIndex(indexNumber: number) {
    try {
      const result = await this.addAttributeDeleteIcon.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.addAttributeDeleteIcon.get(indexNumber).click();
      }
    } catch (error) {}
  }

  public async getCountFromDuplicateTakeoffItemSpinnerControl(): Promise<number> {
    const result = await this.duplicateTakeoffItemSpinnerControlTextInput.getAttribute('title');
    return (AddEstimateItemDialogGlobals.countFromDuplicateTakeoffItemSpinnerControl = await Number.parseInt(
      result,
      10
    ));
  }

  public async clickIntoDuplicateTakeoffItemSpinnerControlTextInputArea() {
    await this.duplicateTakeoffItemSpinnerControlTextInput.click();
  }

  public async clickPlusSpinner() {
    await this.duplicatePlusSpinner.click();
  }

  public async clickMinusSpinner() {
    await this.duplicateMinusSpinner.click();
  }

  public async clearDuplicateTakeoffItemSpinnerControlTextInputValue() {
    await this.clickIntoDuplicateTakeoffItemSpinnerControlTextInputArea();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.CONTROL, protractor.Key.END));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
  }

  public async editDuplicateTakeoffItemSpinnerControlValue(userInput: number) {
    await this.getCountFromDuplicateTakeoffItemSpinnerControl();
    await this.clickIntoDuplicateTakeoffItemSpinnerControlTextInputArea();
    await this.clearDuplicateTakeoffItemSpinnerControlTextInputValue();
    await this.duplicateTakeoffItemSpinnerControlTextInput.sendKeys(userInput);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getCountFromDuplicateTakeoffItemSpinnerControl();
  }

  public async isDuplicateTakeoffItemSpinnerControlTextInputFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.duplicateTakeoffItemSpinnerControlTextInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isDuplicateButtonDuplicateTakeoffItemModalEnabled(): Promise<boolean> {
    return await this.duplicateButtonDuplicateTakeoffItemModal.isEnabled();
  }

  public async isCancelButtonDuplicateTakeoffItemModalEnabled(): Promise<boolean> {
    return await this.cancelButtonDuplicateTakeoffItemModal.isEnabled();
  }

  public async clickCancelButtonTakeoffItemDuplicateModal() {
    try {
      const result = await this.cancelButtonDuplicateTakeoffItemModal.isDisplayed();

      if (result === true) {
        await this.cancelButtonDuplicateTakeoffItemModal.click();
      }
    } catch (error) {}
  }

  public async incrementDuplicateTakeoffItemCountFrom1To10() {
    for (let i = 1; i < 10; i++) {
      await this.getCountFromDuplicateTakeoffItemSpinnerControl();
      await this.clickPlusSpinner();
      await waitForTextToBePresentInElement(
        this.duplicateTakeoffItemSpinnerControlTextInput,
        AddEstimateItemDialogGlobals.countFromDuplicateTakeoffItemSpinnerControl + 1
      );
    }
  }

  public async decrementDuplicateTakeoffItemCountFrom10To1() {
    for (let i = 10; i > 1; i--) {
      await this.getCountFromDuplicateTakeoffItemSpinnerControl();
      await this.clickMinusSpinner();
      await waitForTextToBePresentInElement(
        this.duplicateTakeoffItemSpinnerControlTextInput,
        AddEstimateItemDialogGlobals.countFromDuplicateTakeoffItemSpinnerControl - 1
      );
    }
  }

  public async getDuplicateTakeoffItemSpinnerControlErrorString(): Promise<string> {
    return await this.duplicateTakeoffItemSpinnerControlTextInputError.getText();
  }

  public async enterValueIntoSearchTextInputField(name: string = generateUniqueName(3)) {
    await this.searchTextInput.get(1).sendKeys(name);
  }

  public async editTheSearchTerm(name: string = generateUniqueName(3)) {
    await this.clearSearchTextInputField();
    await this.enterValueIntoSearchTextInputField(name);
  }

  public async getExistingSearchTerm(): Promise<string> {
    return (AddEstimateItemDialogGlobals.searchTerm = await this.searchTextInput.get(1).getAttribute('title'));
  }

  public async clickClearSearchIcon() {
    await this.clearSearchIcon.click();
  }

  public async clearSearchTextInputField() {
    await this.searchTextInput.get(1).click();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async isSearchTextInputFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.searchTextInputBar.get(1).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isSuggestedResultsDroppedDown(): Promise<boolean> {
    return await this.searchDropDownList.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getSearchResults(): Promise<string[]> {
    const arr = [];
    await this.searchResults.each(async item => {
      const text = await item.getAttribute('title');
      arr.push(text);
    });
    return arr;
  }

  public async getSuggestedHeadingsSearchDropdown(): Promise<string[]> {
    const arr = [];
    await this.suggestedHeadingsSearchDropdown.each(async item => {
      const text = await item.getAttribute('title');
      arr.push(text);
    });
    return arr;
  }

  public async getSuggestedHeadingCodesSearchDropdown(): Promise<string[]> {
    const listItems = await this.getSuggestedHeadingsSearchDropdown();
    for (let i = 0; i <= listItems.length - 1; i++) {
      const result = listItems[i].split('-');
      AddEstimateItemDialogGlobals.suggestedHeadingCodes.push(result[0].trim());
    }
    return AddEstimateItemDialogGlobals.suggestedHeadingCodes;
  }

  public async getSuggestedItems(): Promise<string[]> {
    AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown = [];
    await this.suggestedItemsSearchDropdown.each(async item => {
      const text = await item.getAttribute('title');
      AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown.push(text.replace(/\s{5,}/, ' '));
    });
    return AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown;
  }

  public async getWBSMinorToWhichEachSuggestedItemBelongTo(): Promise<string[]> {
    AddEstimateItemDialogGlobals.wbsMinorsToWhichItemsBelongsToSearchDropdown = [];
    await this.wbsMinorToWhichEachSuggestedItemBelongTo.each(async item => {
      const text = await item.getAttribute('title');
      AddEstimateItemDialogGlobals.wbsMinorsToWhichItemsBelongsToSearchDropdown.push(text);
    });
    return AddEstimateItemDialogGlobals.wbsMinorsToWhichItemsBelongsToSearchDropdown;
  }

  public async getSuggestedItemCodesSearchDropdown(): Promise<string[]> {
    AddEstimateItemDialogGlobals.suggestedItemCodesSearchDropdown = [];

    await this.getSuggestedItems();

    for (let i = 0; i <= AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown.length - 1; i++) {
      const result = await AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown[i].split(' ');
      AddEstimateItemDialogGlobals.suggestedItemCodesSearchDropdown.push(result[0].trim());
    }
    return AddEstimateItemDialogGlobals.suggestedItemCodesSearchDropdown;
  }

  public async getWBSMinorCodesUnderWhichSuggestedItemsAreListed(): Promise<string[]> {
    AddEstimateItemDialogGlobals.wbsMinorCodesUnderWhichSuggestedItemsAreListed = [];

    await this.getWBSMinorToWhichEachSuggestedItemBelongTo();

    for (let i = 0; i <= AddEstimateItemDialogGlobals.wbsMinorsToWhichItemsBelongsToSearchDropdown.length - 1; i++) {
      const result = await AddEstimateItemDialogGlobals.wbsMinorsToWhichItemsBelongsToSearchDropdown[i].split('-');
      AddEstimateItemDialogGlobals.wbsMinorCodesUnderWhichSuggestedItemsAreListed.push(result[0].trim());
    }
    return AddEstimateItemDialogGlobals.wbsMinorCodesUnderWhichSuggestedItemsAreListed;
  }

  public async getSectionHeadersSearchDropdownList(): Promise<string[]> {
    const arr = [];
    await this.sectionHeadersSearchDropdownList.each(async item => {
      const text = await item.getAttribute('title');
      arr.push(text);
    });
    return arr;
  }

  public async isSearchButtonEnabled(): Promise<boolean> {
    return await this.searchButton.isEnabled();
  }

  public async clickSearchButton() {
    await this.searchButton.click();
  }

  public async isRelevantSuggestionsDisplayedForTheEnteredSearchTermAddItemDialogSearch(
    searchTerm: string
  ): Promise<boolean> {
    const results: boolean[] = [];
    const listItems = await this.getSearchResults();
    for (const listItem of listItems) {
      results.push(
        listItem.toString().includes(searchTerm) ||
          listItem.toString().includes(searchTerm.toLocaleUpperCase()) ||
          listItem.toString().includes(searchTerm.toLocaleLowerCase())
      );
    }
    return results.every(result => result === true);
  }

  public async isNoMatchesFoundDisplayed(): Promise<boolean> {
    return await this.noMatchesFound.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isAllTheSuggestedHeadingsBelongsToTheSelectedWBS(
    wbsName: string,
    workBreakdownCodes: string[]
  ): Promise<boolean> {
    await wbsServiceUtil.getWorkBreakdownsByRootWorkBreakdownTypeId(wbsName);

    const finalResults: boolean[] = [];
    for (let i = 0; i < workBreakdownCodes.length; i++) {
      const results: boolean[] = [];
      const workBreakdowns = WBSGlobals.workBreakdownsThatBelongToGivenRootWorkBreakdownTypeId;
      for (const workBreakdown of workBreakdowns) {
        if (workBreakdown.code === workBreakdownCodes[i]) {
          results.push(true);
          break;
        } else {
          results.push(false);
        }
      }
      finalResults.push(results.some(result => result === true));
    }
    return finalResults.every(result => result === true);
  }

  public async isAllTheSuggestedItemsBelongsToTheSelectedCLAndWBS(
    clName: string,
    wbsName: string,
    itemCodes: string[]
  ): Promise<boolean> {
    await costLibrariesServiceUtil.getAllItemsUnderACostLibrary(clName);
    await wbsServiceUtil.getWBSTypeCodesByHeaderName(wbsName);

    const finalResults: boolean[] = [];
    for (let i = 0; i < itemCodes.length; i++) {
      const results: boolean[] = [];
      const clItems = ItemsPageGlobals.costLibraryItems;
      for (const clItem of clItems) {
        if (clItem.code === itemCodes[i]) {
          const minorWBSTypeCodes: string[] = [];
          Object.keys(clItem['workBreakDownIds']).forEach(async key => {
            minorWBSTypeCodes.push(key);
          });
          const boolArr: boolean[] = [];
          for (let j = 0; j < minorWBSTypeCodes.length; j++) {
            const indexNumber = WBSGlobals.wbsTypeCodes.length - 1;
            if (WBSGlobals.wbsTypeCodes[indexNumber] === minorWBSTypeCodes[j]) {
              boolArr.push(true);
              break;
            } else {
              boolArr.push(false);
            }
          }
          if (boolArr.some(result => result === true)) {
            results.push(true);
            break;
          } else {
            results.push(false);
          }
        } else {
          results.push(false);
        }
      }
      finalResults.push(results.some(result => result === true));
    }
    return finalResults.every(result => result === true);
  }

  public async isSuggestedItemsOrganizedUnderAppropriateWBSMinor(
    clName: string,
    wbsName: string,
    minorWBSCodeToWhichItemBelongsTo: string,
    itemCodes: string[]
  ): Promise<boolean> {
    await wbsServiceUtil.getWBSTypeCodesByHeaderName(wbsName);
    await wbsServiceUtil.getMinorWorkBreakdownIdByCode(wbsName, minorWBSCodeToWhichItemBelongsTo);
    await costLibrariesServiceUtil.getAllItemsUnderACostLibrary(clName);

    const results: boolean[] = [];
    for (let i = 0; i < itemCodes.length; i++) {
      const clItems = ItemsPageGlobals.costLibraryItems;
      for (const clItem of clItems) {
        if (clItem.code === itemCodes[i]) {
          const indexNumber = WBSGlobals.wbsTypeCodes.length - 1;
          console.log(clItem['workBreakDownIds'][WBSGlobals.wbsTypeCodes[indexNumber]]);
          console.log(WBSGlobals.workBreakdownId);
          if (clItem['workBreakDownIds'][WBSGlobals.wbsTypeCodes[indexNumber]] === WBSGlobals.workBreakdownId) {
            results.push(true);
            break;
          } else {
            results.push(false);
          }
        }
      }
    }
    return results.every(result => result === true);
  }
}
