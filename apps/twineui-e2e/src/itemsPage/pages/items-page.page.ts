import { element, by, protractor, browser } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("settingsButton"));
  addItemButton = element(by.id("add-itemButton"));
  addItemButtonText = element(by.css("button[id='add-itemButton'] > span"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  itemRow = element.all(by.css("div[class='item-row centerVertical']"));
  newItemRow = element(by.id("ircundefinedexp"));
  itemCodeError = element(by.id("item::codeError"));
  expandCollapseIcon = element(by.css("div[id*=':expand-collapse'] i"));
  moreButton = element.all(by.id("Button"));
  moreMenu = element.all(by.css("ul[id='List']"));
  moreMenuOptions = element.all(by.css("ul[id='List']")).first().all(by.css("a[id*='bsdropdown-noroute-item-']"));
  deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
  duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
  itemDescriptionInputText = element.all(by.id("item::description"));
  itemDescriptionBar = element.all(by.css("div[id*='item::descriptionBar']"));
  itemDescriptionError = element(by.id("item::descriptionError"));
  snackbar = element(by.css("table[id='snackbar']"));
  snackbarText = element(by.css("tr td[class='snacktext']"));
  snackbarUndoButton = element(by.css("td span[id='snackbar-btn-txt']"));
  costCategoryCombobox = element.all(by.id("item::costTypesButton"));
  costCategoryComboboxValue = element.all(by.css("div[id='item::costTypesSel'] > span"));
  costCategoryComboboxList = element.all(by.css("ul[id*='costTypesList']"));
  costCategoryDropdownListItem = element.all(by.css("span[id*='item::costTypesSuggestions-checkbox-label-']"));
  costTypeTabLabel = element.all(by.css("span[id*=':COSTLABEL']"));
  wbsChips = element.all(by.css("chip > div[id*='panelWbsTypes-']"));
  wbsTab = element.all(by.css("div[id*='-tab2']"));
  wbsTabLabel = element.all(by.css("div[class='hierarchy-name']"));
  wbsChips = element.all(by.css("div[id*='panelWbsTypes'][class='chip-text useEllipses']"));
  gearIcon = element(by.id("settingsButton"));
  removeConfDialog = element(by.id("dialog-bs-confirm"));

  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  };

  public async clickBreadCrumb(): Promise<void> {
    await this.breadcrumb.click();
    await browser.sleep(2000);
  };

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

  public async getMoreMenuOptions(): Promise<any> {
    return await this.moreMenuOptions.getText();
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

  public async isItemCodeFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isItemCodeFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    let result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isItemDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isItemDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    let result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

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

    else if (result === jsonItems.colorCodeRgba.addItemButtonFocused) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsPageGlobals.itemCode.length === 31) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsPageGlobals.itemCode.length === 301) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickAddItemButton(): Promise<void> {
    await this.addItemButton.click();
    await browserWaitUntilVisibilityOf(this.newItemRow, ItemsPage.timeout);
  };

  public async clickItemCodeField(indexNumber: number): Promise<void> {
    await this.itemCodeInputText.get(indexNumber).click();
  };

  public async clickDescriptionField(indexNumber: number): Promise<void> {
    await this.itemDescriptionInputText.get(indexNumber).click();
  };

  public async clickCostCategoryCombobox(indexNumber: number): Promise<void> {
    await this.costCategoryCombobox.get(indexNumber).click();
  };

  public async assignCostCategory(indexNumber: number): Promise<void> {
    await this.costCategoryDropdownListItem.get(indexNumber).click();
  };

  public async clickMoreDelete(indexNumber: number): Promise<void> {
    await this.clickMoreButton(0);
    await this.deleteOption.get(indexNumber).click();
  };

  public async clickMoreDuplicate(indexNumber: number): Promise<void> {
    await this.clickMoreButton(0);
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

  public async clickWbsTab(indexNumber: number): Promise<void> {
    await this.wbsTab.get(indexNumber).click();
  };

  async getItemRowCount(): Promise<number> {
    await this.itemRow.count().then((count) => {
      ItemsPageGlobals.retrievedRowCount = count;
    })
    return ItemsPageGlobals.retrievedRowCount;
  }

  async getItemRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
    await this.getItemRowCount().then(() => {
      ItemsPageGlobals.itemRowCountBeforeAdditionDeletionDuplication = ItemsPageGlobals.retrievedRowCount;
    })
    return ItemsPageGlobals.itemRowCountBeforeAdditionDeletionDuplication;
  }

  async getItemRowCountAfterAdditionDeletionDuplication(): Promise<number> {
    await this.getItemRowCount().then(() => {
      ItemsPageGlobals.itemRowCountAfterAdditionDeletionDuplication = ItemsPageGlobals.retrievedRowCount;
    })
    return ItemsPageGlobals.itemRowCountAfterAdditionDeletionDuplication;
  }


  public async clearTheItemCodeField(indexNumber: number) {
    await this.itemCodeInputText.get(indexNumber).clear();
    await this.itemCodeInputText.click();

    // for (let i = 31; i > 0; i--) {
    //   await this.itemCodeInputText.sendKeys(protractor.Key.BACK_SPACE);
    // }
  };

  public async enterNewItemCode(indexNumber: number, itemCode: string = generateUniqueName()) {
    await this.clearTheItemCodeField(indexNumber);
    await this.itemCodeInputText.sendKeys(itemCode);

  };

  public async clearTheDescriptionField(indexNumber: number) {
    await this.itemDescriptionInputText.get(indexNumber).click();

    for (let i = 301; i > 0; i--) {
      await this.itemDescriptionInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.itemDescriptionInputText.sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewDescription(indexNumber: number, itemDescription: string = generateUniqueName()) {
    await this.clearTheDescriptionField(indexNumber);
    await this.itemDescriptionInputText.sendKeys(itemDescription);
  };

  public async getItemCode(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemCode = await this.itemCodeInputText.get(indexNumber).getAttribute("title");
  };

  public async getDescriptionText(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemDescription = await this.itemDescriptionInputText.get(indexNumber).getAttribute("title");
  };

  // public async getCostCategoryDropdownListItemText(): Promise<void> {
  //   this.costCategoryComboboxValue.first().getText().then((costLabel) => {
  //     ItemsPageGlobals.costTypeTabLabel = costLabel;
  //   })
  // };

  public async getCostCategoryComboBoxValue(indexNumber: number): Promise<string> {
    await browser.sleep(2000);
    return ItemsPageGlobals.costCategoryComboboxValue = await this.costCategoryComboboxValue.get(indexNumber).getText();
  };

  
  public async getCostTypeRowLabelText(indexNumber: number): Promise<string> {
    await browser.sleep(2000);
    return ItemsPageGlobals.costTypeTabLabel = await this.costTypeTabLabel.get(indexNumber).getText();
  };

    
  public async getWbsChipText(indexNumber: number): Promise<string> {
    await browser.sleep(2000);
    return ItemsPageGlobals.wbsChipText = await this.wbsChips.get(indexNumber).getAttribute("title");
  };

  public async getWbsTabLabelText(indexNumber: number): Promise<string> {
    await this.clickWbsTab(0);
    await this.getWbsChipText(0);
    await browser.sleep(2000);
    return ItemsPageGlobals.wbsLabel = await this.wbsTabLabel.get(indexNumber).getAttribute("title");
  };




  public async getCostCategoryDropdownListItemTexts(): Promise<void> {
     ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async (value) => {
      await browser.actions().mouseMove(value).perform();
      await value.getText().then(async (Text) => {
        await ItemsPageGlobals.costCategoryDropdownListItems.push(Text);
      })
    })
  };

  public async addItem(): Promise<void> {
    await this.clickAddItemButton();
    await this.enterNewItemCode(0, jsonItems.inputText.itemCode1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(this.snackbar, 20000);
    await browser.sleep(5000);
  };

  public async assignAllCostCategories(): Promise<void> {
    await this.costCategoryDropdownListItem.each(async (values) => {
      await browser.actions().mouseMove(values).perform();
      await values.click();
      await browser.sleep(1000);
    })
  };

  // await this.enterNewDescription(0, jsonItems.inputText.itemDescription);
  // await this.getDescriptionText(0);
  // await this.clickCostCategoryCombobox(0);
  // await this.clickCostCategoryDropdownListItem(0);
  // await this.getCostCategoryComboBoxValue(0);

  // public async getCostTypeSuggestions(): Promise<any> {
  // }


  // public async clickOnComboBoxToOpenOrCloseDropDownList(comboBox, dropDownList): void {
  //   this.clickCostCategoryField();
  //   browserWaitHelper.waitForElement(dropDownList);
  //   browser.driver.switchTo().activeElement().click();
  //   browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
  // }

  public async clickGearIcon(): Promise<void> {
    await this.gearIcon.click();
  };

  public async removeCCOrWBS(costCenterOrWBSName: string): Promise<void> {
    let title = await costCenterOrWBSName
    let chipDeleteIcon = await element(by.xpath("//div[@title='" + title + "']/parent::div/child::mat-icon"));
    await browserWaitUntilVisibilityOf(chipDeleteIcon, ItemsPage.timeout);
    await chipDeleteIcon.click();
    await browserWaitUntilVisibilityOf(this.removeConfDialog, ItemsPage.timeout);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove, protractor.Key.ENTER);
  };

}