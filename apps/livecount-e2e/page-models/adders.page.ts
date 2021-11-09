import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class AddersPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  adderTextBox = element(by.id('adderInput'));
  changeAdderValueButton = element(by.id('commitButton'));

  public async SendKeysAdderTextBox(AdderValue) {
    await this.EventHandler.sendKeys(AdderValue, this.adderTextBox);
  }

  public async GetTextAdderTextBox() {
    return await this.EventHandler.GetElementValue(this.adderTextBox);
  }

  public async ClickChangeAdderValueButton() {
    await this.EventHandler.Click(this.changeAdderValueButton);
  }
} // end AddersPage
