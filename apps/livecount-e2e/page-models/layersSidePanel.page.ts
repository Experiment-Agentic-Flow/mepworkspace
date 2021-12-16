import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class LayersSidePanelPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  CreateLayerButtonSidePanel = element(by.id('addButton'));
  LayerNameTextBox = element(by.css('input[formControlname=name]'));
  DefaultStyleDropdown = element(by.css('[formcontrolname=layerDefaultStyle]'));
  ItemToSelectInDefaultStyleDropdown = element.all(by.css('[class="ng-option"]'));
  CreateLayerButtonModal = element(by.css('[class="btn btn-primary"]'));
  CloseManageLayersSidePanelButton = element(by.css("#manageLayerSlider #closePanel"))

  public async ClickCreateLayerButtonSidePanel() {
    await this.EventHandler.Click(this.CreateLayerButtonSidePanel);
  }

  public async SendKeysLayerNameTextBox(LayerName) {
    await this.EventHandler.sendKeys(LayerName, this.LayerNameTextBox);
  }

  public async ClickCreateDefaultStyleDropdown() {
    await this.EventHandler.Click(this.DefaultStyleDropdown);
  }

  public async SelectValueItemToSelectInDefaultStyleDropdown(StyleName) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInDefaultStyleDropdown, StyleName);
  }

  public async ClickCreateLayerButtonModal() {
    await this.EventHandler.Click(this.CreateLayerButtonModal);
  }

  public async ClickCloseManageLayersSidePanelButton() {
    await this.EventHandler.Click(this.CloseManageLayersSidePanelButton);
  }
  
} // end LayersSidePanelPage
