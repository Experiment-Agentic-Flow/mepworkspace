import { by, element } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export class SystemsPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  AddNewSystemButton = element(by.id('btnAddSystem'));
  allSystems = element.all(by.css('.system-select-name'));

  public async ClickAddNewSystemButton() {
    await this.EventHandler.Click(this.AddNewSystemButton);
  };

  public async ReturnSpecificSystemName(index) {
    return await this.allSystems.get(index).getText();
  };

  public async ReturnCountOfAllSystems() {
    return await this.EventHandler.CountOfElements(this.allSystems);
  };

  // MepBusySpinner = element(by.css('[ng-reflect-mep-busy="true"]'));
  // SystemColorIndicator = element(by.id('trigger'));
  // SystemColorSelectorNavyBlue = element(by.id('#000B69'));

  // // Add new system section
  // CancelButton = element(by.id('btnCancelSystem'));
  // CreateNewSystemButton = element(by.id('btnCreateNewSystem'));
  // SystemNameComboBox = element(by.id('systemSelect'));
  // SystemNameComboBoxArrow = element(by.css('[class="ng-arrow"]'));
  // SystemNameComboBoxClearAll = element(by.css('[class="ng-clear"]'));

  // // Add new system combobox - system names
  // ChilledWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Chilled Water (Return)'));
  // CondensateSteamAddSytem = element(by.cssContainingText('.system-select-name', 'Condensate (Steam)'));
  // CondenserWaterAddSystem = element(by.cssContainingText('.system-select-name', 'Condenser Water'));
  // HeatingHotWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Heating Hot Water (Return)'));
  // PotableWaterColdAddSystem = element.all(by.cssContainingText('.system-select-name', 'Potable Water, Cold'));
  // SanitaryWasteUnderGroundAddSystem = element(
  //   by.cssContainingText('.system-select-name', 'Sanitary Waste, Under Ground')
  // );

  // // Added systems displayed
  // AllStaticEstimateNames = element.all(by.css('[class="static-estimate-name"]'));
  // JobItemsSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Job Items '));
  // NoSystemsText = element(by.id('no-systems-txt'));
  // PotableWaterColdSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Potable Water, Cold '));
  // TestSystemNameSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Test System Name '));

  // // Added systems - item lists displayed
  // CarbonSteelStdWtButtWeldPicklist = element(
  //   by.cssContainingText('.material-element', ' Carbon Steel, Std Wt, Butt Weld ')
  // );
  // CopperTypeL955SolderedAddedPicklist = element.all(
  //   by.cssContainingText('.material-element', ' Copper, Type L, 95/5 Solder ')
  // );
  // CopperTypeLPressAddedPicklist = element(by.cssContainingText('.material-element', ' Copper, Type L, Press '));
  // ForgedSteel3000ThreadAddedPicklist = element(
  //   by.cssContainingText('.material-element', ' Forged Steel, 3000#, Thread ')
  // );
  // PEXCrimpExpansionRingBrassFittingsAddedPicklist = element(
  //   by.cssContainingText('.material-element', ' PEX, Crimp/Expansion Ring, Brass Fittings ')
  // );
  // PEXCrimpExpansionRingPlasticFittingsAddedPicklist = element(
  //   by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion Ring, Plastic Fittings ')
  // );

  // // Added systems - colors displayed
  // NewColorDisplayedPotableWaterColdNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105);"]'));

  // // Edit system section
  // CancelRemoveSystemButton = element(by.css('aria-label="Cancel"'));
  // EditPencilIcon = element.all(by.id('editImage'));
  // EditPencilIcon2 = element(by.css('[class="color-swatch"]'));
  // RemovePopupButtonHover = element(
  //   by.css(
  //     '[class="dx-button dx-button-normal dx-button-mode-contained dx-widget modal-delete-button dx-button-has-text dx-dialog-button"]'
  //   )
  // );
  // RemoveSystemOnPopupButton = element(by.css('[aria-label="Remove"]'))
  //   .element(by.css('[class="dx-button-content"]'))
  //   .element(by.css('[class="dx-button-text"]'));
  // RemoveThisSystemButton = element(by.id('btnRemoveSystemTop'));
  // SystemNameTextbox = element(by.css('[class="dx-texteditor-input-container"]')).element(
  //   by.css('[class="dx-texteditor-input"]')
  // );

  /*
  public async SelectPotableWaterColdAddSystem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.PotableWaterColdAddSystem);
    await this.PotableWaterColdAddSystem.click();
  }

  public async ReturnPotableWaterColdSystemDisplayed(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.PotableWaterColdSystemDisplayed);
    return await this.PotableWaterColdSystemDisplayed.getText();
  }

  public async ReturnCopperTypeLPressAddedPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CopperTypeLPressAddedPicklist);
    return await this.CopperTypeLPressAddedPicklist.getText();
  }

  public async ClickEditPencilIcon(rowNumber): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EditPencilIcon2);
    await browser
      .actions()
      .mouseMove(this.EditPencilIcon2)
      .perform();
    // slight delay so the edit pencil can be interactable
    await browser.sleep(50);
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EditPencilIcon);
    await this.EditPencilIcon.get(rowNumber).click();
  }

  public async clickColorSelectorPopupNavyBlue(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SystemColorSelectorNavyBlue);
    await this.SystemColorSelectorNavyBlue.click();
  }

  public async ReturnNewColorDisplayedPotableWaterColdNavyBlue(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.NewColorDisplayedPotableWaterColdNavyBlue);
    return await this.NewColorDisplayedPotableWaterColdNavyBlue.getCssValue('background-color');
  }

  public async SelectHeatingHotWaterReturnAddSystem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.HeatingHotWaterReturnAddSystem);
    await this.HeatingHotWaterReturnAddSystem.click();
  }

  public async ReturnPEXCrimpExpansionRingPlasticFittingsAddedPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.PEXCrimpExpansionRingPlasticFittingsAddedPicklist);
    return await this.PEXCrimpExpansionRingPlasticFittingsAddedPicklist.getText();
  }

  public async ReturnPEXCrimpExpansionRingBrassFittingsAddedPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.PEXCrimpExpansionRingBrassFittingsAddedPicklist);
    return await this.PEXCrimpExpansionRingBrassFittingsAddedPicklist.getText();
  }

  public async SelectCondenserWaterAddSystem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CondenserWaterAddSystem);
    await this.CondenserWaterAddSystem.click();
  }

  public async ReturnCopperTypeL955SolderedAddedPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CopperTypeL955SolderedAddedPicklist);
    return await this.CopperTypeL955SolderedAddedPicklist.getText();
  }

  public async IsPotableWaterColdSystemDisplayed(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.PotableWaterColdSystemDisplayed);
    return await this.PotableWaterColdSystemDisplayed.isPresent();
  }

  public async SelectCondensateSteamAddSytem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CondensateSteamAddSytem);
    await this.CondensateSteamAddSytem.click();
  }

  public async ReturnForgedSteel3000ThreadAddedPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForgedSteel3000ThreadAddedPicklist);
    return await this.ForgedSteel3000ThreadAddedPicklist.getText();
  }

  public async ClickCreateNewSystemButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CreateNewSystemButton);
    await this.CreateNewSystemButton.click();
  }

  public async enterNameTextBoxCreateNewSystem(name): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SystemNameComboBox);

    await this.SystemNameComboBox.click();
    await this.SystemNameComboBox.sendKeys(name);
  }

  public async ReturnTestSystemNameSystemDisplayed(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TestSystemNameSystemDisplayed);
    return await this.TestSystemNameSystemDisplayed.getText();
  }

  public async CountOfAllStaticEstimateNames(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AllStaticEstimateNames);
    return await this.AllStaticEstimateNames.count();
  }

  public async ClickRemoveThisSystemButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RemoveThisSystemButton);
    await this.RemoveThisSystemButton.click();
  }

  public async ClickRemoveSystemOnPopupButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RemovePopupButtonHover);
    await browser
      .actions()
      .mouseMove(this.RemovePopupButtonHover)
      .perform();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RemoveSystemOnPopupButton);
    await this.RemoveSystemOnPopupButton.click();
  }

  public async ReturnJobItemsSystemDisplayed(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.JobItemsSystemDisplayed);
    return await this.JobItemsSystemDisplayed.getText();
  }

  public async SelectChilledWaterReturnAddSystem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ChilledWaterReturnAddSystem);
    await this.ChilledWaterReturnAddSystem.click();
  }

  public async SelectSanitaryWasteUnderGroundAddSystem(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SanitaryWasteUnderGroundAddSystem);
    await this.SanitaryWasteUnderGroundAddSystem.click();
  }

  public async WaitForMepBusySpinner(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.MepBusySpinner);
    return true;
  }

  public async ClickCancelButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CancelButton);
    await this.CancelButton.click();
  }

  public async ReturnNoSystemsText(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.NoSystemsText);
    return await this.NoSystemsText.getText();
  }

  public async ReturnCarbonSteelStdWtButtWeldPicklist(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CarbonSteelStdWtButtWeldPicklist);
    return await this.CarbonSteelStdWtButtWeldPicklist.getText();
  }
  */
} // end SystemsPage
