import { element, by, protractor, browser } from "protractor";
import { ItemsGlobals } from "../../globals/items-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../items/testData/data.json');

export class ItemsPage {
  static timeout = 150000;

  gearIcon = element(by.id("settingsButton"));
  breadcrumb = element(by.id("bcrumb0"));
  costLibraryName = element(by.id("bcrumb1"));
  addItemButton = element(by.id("add-itemButton"));
  addItemButtonText = element(by.css("button[id='add-itemButton'] > span"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  itemRow = element.all(by.css("div[class='item-row centerVertical']"));
  newItemRow = element(by.id("ircundefinedexp"));
  itemCodeError = element(by.id("item::codeError"));
  expandCollapseIcon = element(by.css("div[id*=':expand-collapse'] i"));
  moreButton = element.all(by.id("Button"));
  moreMenuItems = element.all(by.css("a[id*='bsdropdown-noroute-item-']"));
  moreMenu = element.all(by.css("ul[id='List']"));
  deleteOption = element.all(by.css("a[title='Delete']"));
  duplicateOption = element.all(by.css("a[title='Duplicate']"));
  itemDescriptionInputText = element(by.css("input[id*=':description']"));
  itemDescriptipnBar = element(by.id("item::descriptionBar"));
  itemDescriptionError = element(by.css("div[id='item::descriptionError']"));
  snackbar = element(by.css("table[id='snackbar']"));
  snackbarText = element(by.css("tr td[class='snacktext']"));
  snackbarUndoButton = element(by.css("td span[id='snackbar-btn-txt']"));
  costCategoryCombobox = element.all(by.css("button[id*=':costTypesButton']")); 
  costCategoryCombobox1 = element.all(by.css("button[id='item::costTypesButton']"));
  costCategoryComboboxValue = element.all(by.css("button[id*=':costTypesButton']"));
  costCategoryComboboxList = element.all(by.css("ul[id*='costTypesList']"));
  costCategoryDropdownListItem = element.all(by.css("span[id*='costTypesSuggestions-checkbox-label']"));
  costTypeTabLabel = element.all(by.css("span[id*=':COSTLABEL']"));
  costCategoryComboBoxText = element.all(by.css("span[class='selected-text']"));


  public async isItemRowExpanded(): Promise<boolean> {
    let result = await this.expandCollapseIcon.getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }
    else {
      return false;
    };
  };

  public async isNewItemRowDisplayed(): Promise<boolean> {
    return await this.newItemRow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isCostCategoryComboboxListDisplayed(indexNumber: number): Promise<boolean> {
    return await this.costCategoryComboboxList.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSnackBarDisplayed(): Promise<boolean> {
    return await this.snackbar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSnackbarUndoButtonDisplayed(): Promise<boolean> {
    return await this.snackbarUndoButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isMoreMenuDisplayed(indexNumber: number): Promise<boolean> {
    return await this.moreMenu.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  // public async getDropDownListItemTextOfNewlyAddedItemRow(): Promise<string> {
  //   return await this.moreButtonDropDownListItems.first().getText();
  // };

  public async getMoreMenuItems(): Promise<any> {
    return await this.moreMenuItems.getText();
  };


  // public async retrieveAddItemButtonText(): Promise<any> {
  //   await this.addItemButton.getText().then(async (text) => {
  //     const retrievedText = await text;
  //     const a = await retrievedText.split('+');
  //     await console.log(a);
  //     const b = await a[1];
  //     return b;
  //   })
  // }

  public async isItemCodeFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.itemCodeBar.getCssValue("border-bottom");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isItemCodeFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.itemCodeBar.getCssValue("border-bottom");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getItemCodeErrorString(): Promise<string> {
    return await this.itemCodeError.getText();
  };

  public async getItemDescriptionErrorString(): Promise<string> {
    return await this.itemDescriptionError.getText();
  };

  public async getSnackbarText(): Promise<string> {
    return await this.snackbarText.getText();
  };

  public async isAddItemButtonInFocus(): Promise<boolean> {
    let result = await this.addItemButton.getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.addItemButtonFocused) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgb.addItemButtonFocused) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsGlobals.itemCode.length === 31) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsGlobals.itemCode.length === 301) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickBreadCrumb() {
    await this.breadcrumb.click();
    await browser.sleep(2000);
  };

  public async clickAddItemButton(): Promise<void> {
    await browser.sleep(2000);
    await this.addItemButton.click();
    await browserWaitUntilVisibilityOf(this.newItemRow, ItemsPage.timeout);
  };

  public async clickCostLibraryName(): Promise<void> {
    await this.costLibraryName.click();
  };

  public async clickItemCodeField(indexNumber: number): Promise<void> {
    await browser.sleep(2000);
    await this.itemCodeInputText.get(indexNumber).click();
  };

  public async clickCostCategoryCombobox(indexNumber: number): Promise<void> {
    await browser.sleep(5000);
    await this.costCategoryCombobox.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.costCategoryComboboxList.get(indexNumber), ItemsPage.timeout);
  };

  public async clickCostCategoryDropdownListItem(indexNumber: number): Promise<void> {
    await this.costCategoryDropdownListItem.get(indexNumber).click();
  };

    // Select a cost type by its name
    public async selectDesiredCostType(costType): Promise<void> {
      await this.costCategoryDropdownListItem.filter(async (item) => {
        const text = await item.getText();
        return text === costType;
      }).click();
    }

  public async isMoreMenuHavingOnHoverState(indexNumber: number): Promise<boolean> {
    let result = await this.moreMenuItems.get(indexNumber).getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.listItemOnHoverState) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.listItemOnHoverState) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickMoreDelete(indexNumber: number): Promise<void> {
    await this.clickMoreButton(0);
    await this.deleteOption.get(indexNumber).click();
    await waitForTextToBePresentInElement(this.snackbarText, jsonItems.expectedText.deleteSnackBarText);
  };

  public async clickMoreDuplicate(indexNumber: number): Promise<void> {
    await this.clickMoreButton(0);
    await this.duplicateOption.get(indexNumber).click();
    await waitForTextToBePresentInElement(this.snackbarText, jsonItems.expectedText.duplicateSnackBarText);
  };

  public async clickDuplicate(indexNumber: number): Promise<void> {
    await this.duplicateOption.get(indexNumber).click();
  };

  public async getAddItemButtonText(): Promise<string> {
    return await this.addItemButtonText.getText();
  };

  public async clickMoreButton(indexNumber: number): Promise<void> {
    await this.moreButton.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.moreMenu.get(indexNumber), ItemsPage.timeout);
  };

  public async clickSnackBarUndoButton(): Promise<void> {
    await this.snackbarUndoButton.click();
  };

  async getItemRowCount(): Promise<number> {
    await this.itemRow.count().then((count) => {
      ItemsGlobals.retrievedRowCount = count;
    })
    return ItemsGlobals.retrievedRowCount;
  }

  async getItemRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
    await this.getItemRowCount().then(() => {
      ItemsGlobals.itemRowCountBeforeAdditionDeletionDuplication = ItemsGlobals.retrievedRowCount;
    })
    return ItemsGlobals.itemRowCountBeforeAdditionDeletionDuplication;
  }

  async getItemRowCountAfterAdditionDeletionDuplication(): Promise<number> {
    await this.getItemRowCount().then(() => {
      ItemsGlobals.itemRowCountAfterAdditionDeletionDuplication = ItemsGlobals.retrievedRowCount;
    })
    return ItemsGlobals.itemRowCountAfterAdditionDeletionDuplication;
  }


  public async clearTheItemCodeField(indexNumber: number) {
    await this.itemCodeInputText.get(indexNumber).clear();

    // for (let i = 31; i > 0; i--) {
    //   await this.itemCodeInputText.sendKeys(protractor.Key.BACK_SPACE);
    // }
  };

  public async enterNewItemCode(indexNumber: number, itemCode: string = generateUniqueName()) {
    await this.clearTheItemCodeField(indexNumber);
    await this.itemCodeInputText.sendKeys(itemCode);
  };

  public async enterItemCode(indexNumber: number, itemCode: string = generateUniqueName()) {
    await this.itemCodeInputText.get(indexNumber).sendKeys(itemCode, protractor.Key.TAB);
  };

  public async clearTheDescriptionField(indexNumber: number) {
    await this.itemDescriptionInputText.get(indexNumber).click();

    for (let i = 301; i > 0; i--) {
      await this.itemDescriptionInputText.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterNewDescription(indexNumber: number, itemDescription: string = generateUniqueName()) {
    await this.clearTheDescriptionField(indexNumber);
    await this.itemDescriptionInputText.sendKeys(itemDescription);
  };

  public async getItemCode(indexNumber: number): Promise<string> {
    await this.itemCodeInputText.get(indexNumber).getText();
    return ItemsGlobals.itemCode = await this.itemCodeInputText.getText();
  };

  public async getDescriptionText(): Promise<string> {
    return ItemsGlobals.itemDescription = await this.itemDescriptionInputText.getText();
  };

  public async isItemDescriptionFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.itemDescriptipnBar.getCssValue("border-bottom");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isItemDescriptionFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.itemDescriptipnBar.getCssValue("border-bottom");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getCostCategoryDropdownListItemText(): Promise<void> {
    this.costCategoryDropdownListItem.first().getText().then((costLabel) => {
      ItemsGlobals.costTypeTabLabel = costLabel;
    })
  };

  // public async getCostTypeListItems(): Promise<any> {
  //   CostTypeTableGlobals.costTypeListItemNames = await new Array();
  //   await this.newlyAddedCostTypeDropdownListItems.each(async (costTypeListItems) => {
  //     await costTypeListItems.getAttribute('title').then(async (costTypeListItems) => {
  //       await CostTypeTableGlobals.costTypeListItemNames.push(costTypeListItems);
  //     })
  //   })
  //   return await CostTypeTableGlobals.costTypeListItemNames;
  // };

  public async getCostCategoryDropdownListItemTexts(): Promise<void> {
    await browser.sleep(2000);
    ItemsGlobals.costCategoryDropdownListItem = await new Array();
    await this.costCategoryDropdownListItem.each(async (value) => {
      await browser.actions().mouseMove(value).perform();
      await value.getText().then(async (text) => {
        await ItemsGlobals.costCategoryDropdownListItem.push(text);
      })
      return await ItemsGlobals.costCategoryDropdownListItem;
    })
  };

  public async selectDesiredCostCategory(costCategory): Promise<void> {
    await this.costCategoryDropdownListItem.filter(async (item) => {
      const text = await item.getText();
      return text === costCategory;
    }).click();
    //await waitForTextToBePresentInElement(this.snackBar, jsonCostTypeTableData.snackBarText.costCategoryAdded);
    //await this.getCostTypeValue();
  }

  public async getCostCategoryComboBoxText(indexNumber: number): Promise<string> {
    await browser.sleep(3000);
    return ItemsGlobals.costTypeTabLabel = await this.costCategoryComboBoxText.get(indexNumber).getText();
  };

  public async clickCostCategoryDropdownListItemLast(): Promise<void> {
    await browser.actions().mouseMove(this.costCategoryDropdownListItem.last());
    await this.costCategoryDropdownListItem.last().click();
  };

  // public async 

  // public async getCostTypeSuggestions(): Promise<any> {

  // }


  // public async clickOnComboBoxToOpenOrCloseDropDownList(comboBox, dropDownList): void {
  //   this.clickCostCategoryField();
  //   browserWaitHelper.waitForElement(dropDownList);
  //   browser.driver.switchTo().activeElement().click();
  //   browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
  // }
};