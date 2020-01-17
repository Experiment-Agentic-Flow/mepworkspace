import { element, by, protractor } from "protractor";
import { ItemsGlobals } from "../../globals/items-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../items/testData/data.json');

export class ItemsPage {
  static timeout = 30000;

  gearIcon = element(by.id("settingsButton"));
  costLibraryName = element(by.id("bcrumb1"));
  addItemButton = element(by.css("primary-button[id='add-item']"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  itemRow = element.all(by.css("div[class='item-row-container']"));
  itemCodeError = element(by.id("item--codeError"));
  newItemRowExpanded = element(by.css("div[class='item-row-container'][id*='ircundefinedexp']"));
  moreButton = element.all(by.css("button[class='dropdown-toggle d-flex flex-row more-button']"));
  moreButtonDropDownListItems = element.all(by.css("more-menu > div > ul > li > a"));
  moreButtonDropDownList = element.all(by.css("ul[id='List']"));
  deleteOption = element.all(by.css("a[title='Delete']"));
  duplicateOption = element.all(by.css("a[title='Duplicate']"));
  itemDescriptionInputText = element(by.css("input[id*=':description']"));
  itemDescriptipnBar = element(by.id("item::descriptionBar"));
  itemDescriptionError = element(by.css("div[id='item::descriptionError']"));
  tableCostCategoryColumn = element.all(by.css("div[class='column-heading-cell']")).get(4);
  itemsPageSnackbar = element(by.css("tr td[class='snacktext']"));
  itemsPageSnackbarUndoButton = element(by.css("td span[id='snackbar-btn-txt']"));


  public async isNewItemRowDisplayed(): Promise<boolean> {
    return await this.itemRow.first().isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSnackBarDisplayed(): Promise<boolean> {
    return await this.itemsPageSnackbar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSnackbarUndoButtonDisplayed(): Promise<boolean> {
    return await this.itemsPageSnackbarUndoButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isItemMoreButtonDropdownDisplayed(): Promise<boolean> {
    return await this.moreButtonDropDownList.first().isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getDropDownListItemTextOfNewlyAddedItemRow(): Promise<string> {
    return await this.moreButtonDropDownListItems.first().getText();
  };

  public async isNewItemRowDisplayedInExpandedState(): Promise<boolean> {
    return await this.newItemRowExpanded.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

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

  public async isMoreButtonListItemHighlightedOnHovering(): Promise<boolean> {
    let result = await this.moreButtonDropDownListItems.first().getCssValue("background-color");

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

  public async getItemSnackbarText(): Promise<string> {
    return await this.itemsPageSnackbar.getText();
  };

  public async isAddItemButtonInFocus(): Promise<boolean> {
    let result = await this.addItemButton.getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.addItemButtonFocussed) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgb.addItemButtonFocussed) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickAddItemButton(): Promise<void> {
    await this.addItemButton.click();
  };

  public async clickTableColumnHeader(): Promise<void> {
    await this.tableCostCategoryColumn.click();
  };

  public async clickCostLibraryName(): Promise<void> {
    await this.costLibraryName.click();
  };

  public async clickDeleteOptionUnderMoreButton(): Promise<void> {
    await this.deleteOption.first().click();
  };

  public async clickDuplicateOptionUnderMoreButton(): Promise<void> {
    await this.duplicateOption.first().click();
  };

  public async getAddItemButtonText(): Promise<string> {
    return await this.addItemButton.getText();
  };

  public async clickMoreButtonOfAnItemRow(): Promise<void> {
    await this.moreButton.first().click();
  };

  async retrieveItemRowCount(): Promise<number> {
    await this.itemRow.count().then((count) => {
      ItemsGlobals.retrievedCount = count;
    })
    return ItemsGlobals.retrievedCount;
  }

  async retrieveItemRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
    await this.retrieveItemRowCount().then(() => {
      ItemsGlobals.itemRowCountBeforeAdditionDeletionDuplication = ItemsGlobals.retrievedCount;
    })
    return ItemsGlobals.itemRowCountBeforeAdditionDeletionDuplication;
  }

  async retrieveItemRowCountAfterAdditionDeletionDuplication(): Promise<number> {
    await this.retrieveItemRowCount().then(() => {
      ItemsGlobals.itemRowCountAfterAdditionDeletionDuplication = ItemsGlobals.retrievedCount + 1;
    })
    return ItemsGlobals.itemRowCountAfterAdditionDeletionDuplication;
  }

  
  public async clearTheItemCodeField() {
    await this.itemCodeInputText.click();

    for (let i = 31; i > 0; i--) {
      await this.itemCodeInputText.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterNewItemCode(itemCode: string = generateUniqueName()) {
    await this.clearTheItemCodeField();
    await this.itemCodeInputText.sendKeys(itemCode);
  };

  public async clearTheDescriptionField() {
    await this.itemDescriptionInputText.click();

    for (let i = 301; i > 0; i--) {
      await this.itemDescriptionInputText.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterNewDescription(itemDescription: string = generateUniqueName()) {
    await this.clearTheDescriptionField();
    await this.itemDescriptionInputText.sendKeys(itemDescription);
  };

  public async getItemCode(): Promise<string> {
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

};