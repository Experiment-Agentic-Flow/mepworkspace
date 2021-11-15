import { by, browser, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class UserSettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  PolarAnglesRadioButton = element.all(by.css("input[formControlname=angleInterval]"));
  AdderRadioButton  = element(by.css("[value='Adder']"))
  ElevationRadioButton  = element(by.css("[value='Elevation']"))
  AdderTextField = element(by.className("dx-texteditor-input"))

   public async ClickPolarAnglesRadioButton(polarAngleIndex) {
     await this.PolarAnglesRadioButton.get(polarAngleIndex).click();
   };

   public async ClickAddersRadioButton() {
    await this.EventHandler.Click(this.AdderRadioButton);
  };

  public async ClickElevationRadioButton() {
    await this.EventHandler.Click(this.ElevationRadioButton);
  };

  public async ClickAdderTextField() {
    await this.EventHandler.Click(this.AdderTextField);
  };

  public async SendKeysAdderTextField(AdderValue) {
    await this.EventHandler.sendKeys(AdderValue, this.AdderTextField)
  };

} // end UserSettingsPage
