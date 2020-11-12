import { browser, by, ElementFinder, element } from "protractor";
import { browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";

export enum CreateNewItemFormFields {
  ChooseTakeoffList = 'Choose Takeoff List',
  ItemName = 'Item name',
  Price = 'Price',
  Labor = 'Labor (Hours)',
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
  validationText = browser.element(by.css('.dx-validationsummary-item-content'));
  cancelCreateNewItem = browser.element(by.id('buttonCancelJobItemSave'));
  chooseTakeoffListDropdown = browser.element(by.css('input[id$="_picklistId"]'));

  async getField(requiredField: CreateNewItemFormFields): Promise<ElementFinder> {
    return await this.allFieldsOnJobItemForm.filter(async (fieldOnJobItemForm) => {
      const fieldName = await fieldOnJobItemForm.getText();
      return fieldName.includes(requiredField);
    }).first();
  }

  async getInputBoxOfField(fieldName: CreateNewItemFormFields): Promise<ElementFinder> {
    const requiredField: ElementFinder = await this.getField(fieldName);
    return requiredField.element(by.css('[class^="dx-item-content"]')).element(by.css('[class^="dx-field-item-content "]')).element(by.css('input[class="dx-texteditor-input"]'))
  }

  async enterFieldValue(fieldName: CreateNewItemFormFields, fieldValue: string): Promise<void> {
    const field: ElementFinder = await this.getInputBoxOfField(fieldName);
    await field.click();
    await field.clear();
    await field.sendKeys(fieldValue);
  }

  async enterItemName(itemName: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.ItemName, itemName);
  }

  async selectFieldValue(fieldValue: string): Promise<void> {
    return await this.sizeList.filter(async (sizeContent) => {
      const size = await sizeContent.getText();
      return size === fieldValue;
    }).first().click();
  }

  async enterSizeOne(size1: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.Size1, size1);
  }

  async enterSizeOneValue(size1: string): Promise<void> {
    await this.sizeOneCombo.click();
    await this.selectFieldValue(size1);
  }

  async enterSizeTwoValue(size2: string): Promise<void> {
    await this.sizeTwoCombo.click();
    await this.selectFieldValue(size2);
  }

  async enterSizeThreeValue(size3: string): Promise<void> {
    await this.sizeThreeCombo.click();
    await this.selectFieldValue(size3);
  }

  async enterPrice(price: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.Price, price);
  }

  async enterLabour(labour: string): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        await this.enterFieldValue(CreateNewItemFormFields.Labour, labour);
        break;
      case 'CH':
      case 'US':
        await this.enterFieldValue(CreateNewItemFormFields.Labor, labour);
        break;
    }
  }

  async clickCreateNewButton(): Promise<void> {
    await this.createNewItemButton.click();
    await browserWaitUntilInvisibilityOf(this.createNewItemPopUp, 120000);
  }

  async clickItemIsLengthBasedCB(flg: boolean): Promise<void> {
    if (flg) {
      await this.itemIsLengthBasedCheckBox.click();
    }
  }

  async clickCreateNewButtonAndValidateText(): Promise<string> {
    await this.createNewItemButton.click();
    return await this.validationText.getText();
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

  async isChooseTakeoffListDropDown(): Promise<boolean> {
    return this.chooseTakeoffListDropdown.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }
}