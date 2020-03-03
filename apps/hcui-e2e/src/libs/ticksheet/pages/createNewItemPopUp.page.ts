import { browser, by, ElementFinder } from "protractor";
import { browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";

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
  createNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Create new item"));
  createNewItemButton = browser.element(by.id('buttonJobItemSave'));
  jobItemForm = browser.element(by.id('jobItemForm'));
  allFieldsOnJobItemForm = this.jobItemForm.element(by.css('div[class^="dx-layout-manager"]')).element(by.css('[class^="dx-box-flex"]')).all(by.css('div[class="dx-item dx-box-item"]'))
  
  async getField(requiredField: CreateNewItemFormFields): Promise<ElementFinder> {
    return await this.allFieldsOnJobItemForm.filter(async (fieldOnJobItemForm)=>{
      const fieldName = await fieldOnJobItemForm.getText();
      return fieldName.includes(requiredField);
    }).first();
  }

  async getInputBoxOfField(fieldName: CreateNewItemFormFields): Promise<ElementFinder> {
    const requiredField: ElementFinder = await this.getField(fieldName);
    if(fieldName === CreateNewItemFormFields.Size1 || fieldName === CreateNewItemFormFields.Size2 || fieldName === CreateNewItemFormFields.Size3){
      
    }
    return requiredField.element(by.css('[class^="dx-item-content"]')).element(by.css('[class^="dx-field-item-content "]')).element(by.css('input[class="dx-texteditor-input"]'))
  }

  async enterFieldValue(fieldName: CreateNewItemFormFields,fieldValue: string): Promise<void> {
    const field: ElementFinder = await this.getInputBoxOfField(fieldName);
    await field.click();
    await field.clear();
    await field.sendKeys(fieldValue);
  }

  async enterItemName(itemName: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.ItemName, itemName);
  }

  async enterSizeOne(size1: string): Promise<void> {
    await this.enterFieldValue(CreateNewItemFormFields.Size1, size1);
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
}