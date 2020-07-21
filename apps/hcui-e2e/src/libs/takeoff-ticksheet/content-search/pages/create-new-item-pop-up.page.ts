import { browser, by, ElementFinder, element } from "protractor";
import { browserWaitUntilInvisibilityOf } from "../../../common/utils/browser-wait-helper.util";

export enum CreateNewItemFormFields {
  ChooseTakeoffList = 'Choose Takeoff List',
  ItemName = 'Item name',
  Price = 'Price',
  Labour = 'Labour (Hours)',
  Size1 = 'Size One',
  Size2 = 'Size Two',
  Size3 = 'Size Three',
  ItemIsLengthBased = 'Item is length based'
}

export class CreateNewItemPopUpPage {
  createNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title", "Create new item"));

  createNewItemButton = browser.element(by.id('buttonJobItemSave'));

  jobItemForm = browser.element(by.id('jobItemForm'));
  allFieldsOnJobItemForm = this.jobItemForm.element(by.css('div[class^="dx-layout-manager"]')).element(by.css('[class^="dx-box-flex"]')).all(by.css('div[class="dx-item dx-box-item"]'));

  sizeList = browser.element.all(by.css('.dx-list-item-content'));
  sizeOneCombo = browser.element(by.css("input[id$='_sizeOne']"));
  sizeTwoCombo = browser.element(by.css("input[id$='_sizeTwo']"));
  sizeThreeCombo = browser.element(by.css("input[id$='_sizeThree']"));

  itemIsLengthBasedCheckBox = browser.element(by.css('.dx-checkbox-icon'));
  cancelCreateNewItem = browser.element(by.id('buttonCancelJobItemSave'));

  private async getField(requiredField: CreateNewItemFormFields): Promise<ElementFinder> {
    return await this.allFieldsOnJobItemForm.filter(async (fieldOnJobItemForm) => {
      const fieldName = await fieldOnJobItemForm.getText();
      return fieldName.includes(requiredField);
    }).first();
  }

  private async getFieldInputBox(fieldName: CreateNewItemFormFields): Promise<ElementFinder> {
    const requiredField: ElementFinder = await this.getField(fieldName);
    return requiredField.element(by.css('[class^="dx-item-content"]')).element(by.css('[class^="dx-field-item-content "]')).element(by.css('input[class="dx-texteditor-input"]'))
  }

  private async enterFieldValue(fieldName: CreateNewItemFormFields, fieldValue: string): Promise<void> {
    const field: ElementFinder = await this.getFieldInputBox(fieldName);
    await field.click();
    await field.clear();
    await field.sendKeys(fieldValue);
  }

  private async selectFieldValue(fieldValue: string): Promise<void> {
    return await this.sizeList.filter(async (sizeContent) => {
      const size = await sizeContent.getText();
      return size === fieldValue;
    }).first().click();
  }

  async enterItemName(itemName: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.ItemName, itemName);
  }

  async selectSizeOne(size1: string): Promise<void> {
    await this.sizeOneCombo.click();
    await this.selectFieldValue(size1);
  }

  async selectSizeTwo(size2: string): Promise<void> {
    await this.sizeTwoCombo.click();
    await this.selectFieldValue(size2);
  }

  async selectSizeThree(size3: string): Promise<void> {
    await this.sizeThreeCombo.click();
    await this.selectFieldValue(size3);
  }

  async enterPrice(price: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.Price, price);
  }

  async enterLabour(labour: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.Labour, labour);
  }

  async clickCreateNewButton(): Promise<void> {
    await this.createNewItemButton.click();
    await browserWaitUntilInvisibilityOf(this.createNewItemPopUp, 120000);
  }

  async tickItemIslEngthBasedCheckBox(tickItemIslEngthBasedCheckBox: boolean): Promise<void> {
    if (tickItemIslEngthBasedCheckBox) {
      await this.itemIsLengthBasedCheckBox.click();
    }
  }

async clickCancelCreateNewItemButton(): Promise<void> {
    await this.cancelCreateNewItem.click();
  }

  async isSizeOneComboDisplayed(): Promise<boolean> {
    return this.sizeOneCombo.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }

  async isSizeTwoComboDisplayed(): Promise<boolean> {
    return this.sizeTwoCombo.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }

  async isSizeThreeComboDisplayed(): Promise<boolean> {
    return this.sizeThreeCombo.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }
}