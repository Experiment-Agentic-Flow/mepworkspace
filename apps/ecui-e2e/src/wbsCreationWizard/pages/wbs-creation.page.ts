import { element, by, browser, promise } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { protractor } from "protractor/built/ptor";
import { WBSGlobals } from "../../globals/wbs-global";
import { waitForExpectedConditionsUsingAndOperator, waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";

const wbsItemsPage = new WBSItemsPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonWBSCreationData = require('../testData/data.json');

export class WBSCreationPage {
  static timeout = 30000;

  wizardTitle = element(by.id("wizard2-title"));
  wbsName = element(by.id("name"));
  wbsNameBar = element(by.id("nameBar"));
  wbsNameError = element(by.id("nameError"));
  wbsHierarchyLevelsInput = element(by.id("wbs-hierarchy-input"));
  wbsHierarchyLevelsInputBar = element(by.id("wbs-hierarchy-inputBar"));
  wbsHierarchyLevelsInputError = element(by.id("wbs-hierarchy-inputError"));
  plusSpinner = element(by.className("ticons ticons-add plus-minus-icon"));
  minusSpinner = element(by.className("ticons ticons-subtract plus-minus-icon"));
  createButton = element(by.id("createButton"));
  createButtonText = element(by.css("button[id='createButton'] span"))
  escButton = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escButtonText = element(by.id("esc-text"));
  wbsLevelNameTextInput = element.all(by.css("input[id*='wbsType']"));
  wbsLevelInputBar = element.all(by.css("div[id*='wbsType']"));
  wbsLevelNameError = element.all(by.css("span[id*='wbsType']"));
  wbsLevelNameInfoIcon = element.all(by.css("div[id*='wbsType'] div i"));

  public async getWizardTitle(): Promise<string> {
    return await this.wizardTitle.getText();
  };

  public async clickCreateButton() {
    await pageScrollBottom();
    await browser.actions().mouseMove(this.createButton).click().perform();
    await browserWaitUntilVisibilityOf(wbsItemsPage.bcrumbWBSTableName, WBSCreationPage.timeout);
  };

  public async enterNewWBSName(newName: string = generateUniqueName(4)) {
    await this.clearTheWBSName();
    await this.wbsName.sendKeys(newName);
  };

  public async getWBSName(): Promise<string> {
    return WBSGlobals.wbsName = await this.wbsName.getAttribute("title");
  };

  public async editWBSName(newName: string = generateUniqueName(4)) {
    await this.enterNewWBSName(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getWBSName();
  };

  public async clickWBSNameTextInput() {
    await browser.actions().mouseMove(this.wbsName).perform();
    await this.wbsName.click();
  }

  public async clearTheWBSName() {
    await this.clickWBSNameTextInput();

    for (let i = 36; i > 0; i--) {
      await this.wbsName.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async clearTheWBSLevelsCount() {
    await this.clickWBSHierarchyLevelsTextInputArea();

    for (let i = 1; i > 0; i--) {
      await this.wbsHierarchyLevelsInput.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterWBSLevelCount(value: number) {
    await this.clearTheWBSLevelsCount();
    await this.wbsHierarchyLevelsInput.sendKeys(value, protractor.Key.TAB);
  };

  public async getWBSHierarchyLevels(): Promise<number> {
    const result = await this.wbsHierarchyLevelsInput.getAttribute("title");
    return WBSGlobals.wbsHierarchyLevels = await Number.parseInt(result, 10);
  };

  public async clickEscButton() {
    
    try {

      const result = await this.escButton.isDisplayed();

      if (result === true) {
        await this.escButton.click();
      }

    } catch (error) {

    }
  };

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled();
  };

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.wbsNameBar.getCssValue("border-bottom-color");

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

  public async isNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.wbsNameBar.getCssValue("border-bottom-color");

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

  public async getNameErrorString(): Promise<string> {
    return await this.wbsNameError.getText();
  };

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOneName(): Promise<boolean> {
    await this.getWBSName();
    if (WBSGlobals.wbsName.length === 36) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOneWBSLevelName(indexNumber: number): Promise<boolean> {
    const result = await this.wbsLevelNameTextInput.get(indexNumber).getAttribute("title");
    if (result.length === 36) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getEscButtonText(): Promise<string> {
    return await this.escButtonText.getText();
  };

  public async getExistingWBSLevelNamesList(): Promise<any> {
    WBSGlobals.wbsLevelNames = await new Array();
    await this.wbsLevelNameTextInput.each(async (wbsLevelName) => {
      await browser.executeScript('var len = document.getElementsByTagName("input").length-1; var ele = document.getElementsByTagName("input")[len]; ele.scrollIntoView();');
      await wbsLevelName.getAttribute('title').then(async (levelName) => {
        await WBSGlobals.wbsLevelNames.push(levelName);
      });
    });
    return await WBSGlobals.wbsLevelNames;
  };

  public async clickPlusSpinner() {
    await this.plusSpinner.click();
  };

  public async clickMinusSpinner() {
    await this.minusSpinner.click();
  };

  public async addALevel() {
    await this.getWBSHierarchyLevels();
    await this.clickPlusSpinner();
    await waitForExpectedConditionsUsingAndOperator(this.wbsHierarchyLevelsInput, (WBSGlobals.wbsHierarchyLevels + 1).toString(), this.wbsLevelNameTextInput.get(WBSGlobals.wbsHierarchyLevels), "Level " + (WBSGlobals.wbsHierarchyLevels + 1).toString())
  };

  public async subtractALevel(lastAvailableWBSLevelNameTextInputValue: string) {
    await this.getWBSHierarchyLevels();
    await this.clickMinusSpinner();
    await waitForExpectedConditionsUsingAndOperator(this.wbsHierarchyLevelsInput, (WBSGlobals.wbsHierarchyLevels - 1).toString(), this.wbsLevelNameTextInput.last(), lastAvailableWBSLevelNameTextInputValue);
  };

  public async incrementWBSHierarchyLevels() {

    for (let i = 1; i < 7; i++) {
      await this.getWBSHierarchyLevels();
      await this.clickPlusSpinner();
      await waitForExpectedConditionsUsingAndOperator(this.wbsHierarchyLevelsInput, (WBSGlobals.wbsHierarchyLevels + 1).toString(), this.wbsLevelNameTextInput.get(i), "Level " + (WBSGlobals.wbsHierarchyLevels + 1).toString());
    }

  };

  public async decrementWBSHierarchyLevels() {

    for (let i = 7; i > 1; i--) {
      await this.getWBSHierarchyLevels();
      await this.clickMinusSpinner();
      await waitForExpectedConditionsUsingAndOperator(this.wbsHierarchyLevelsInput, (WBSGlobals.wbsHierarchyLevels - 1).toString(), this.wbsLevelNameTextInput.last(), "Level " + (WBSGlobals.wbsHierarchyLevels - 1).toString());
    }

  };

  public async clickWBSHierarchyLevelsTextInputArea() {
    await this.wbsHierarchyLevelsInput.click();
  };

  public async editWBSHierarchyLevels(userInput: number) {
    await this.getWBSHierarchyLevels();
    await this.clickWBSHierarchyLevelsTextInputArea();
    await browser.driver.switchTo().activeElement().clear();
    await this.wbsHierarchyLevelsInput.sendKeys(userInput);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.sleep(2000);

    if (userInput > 7) {
      await waitForTextToBePresentInElement(this.wbsHierarchyLevelsInput, WBSGlobals.wbsHierarchyLevels);
    }

    else if (userInput === 0) {
      await waitForTextToBePresentInElement(this.wbsHierarchyLevelsInput, WBSGlobals.wbsHierarchyLevels);
    }

    else {
      await waitForTextToBePresentInElement(this.wbsHierarchyLevelsInput, userInput);
    }

    await this.getWBSHierarchyLevels();

  };

  public async getWBSLevelNamesTextInputFieldsCount(): Promise<number> {
    return await this.wbsLevelNameTextInput.count();
  };

  public async getWBSLevelNameDuplicateErrorsCount(): Promise<number> {
    return await this.wbsLevelNameInfoIcon.count();
  };

  public async isWBSHierarchyLevelsSpinnerBorderBottomRed(): Promise<boolean> {
    const result = await this.wbsHierarchyLevelsInputBar.getCssValue("border-bottom-color");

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

  public async isWBSHierarchyLevelsSpinnerBorderBottomBlue(): Promise<boolean> {
    const result = await this.wbsHierarchyLevelsInputBar.getCssValue("border-bottom-color");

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

  public async isWBSHierarchyLevelsSpinnerBorderBottomWhite(): Promise<boolean> {
    const result = await this.wbsHierarchyLevelsInputBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSLevelNameTextInputFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isWBSLevelNameTextInputFieldBorderBottomWhite(indexNumber: number): Promise<boolean> {
    const result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");
    console.log(result);
    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSLevelNameTextInputFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async getWBSHierarchyLevelsSpinnerControlErrorString(): Promise<string> {
    return await this.wbsHierarchyLevelsInputError.getText();
  };

  public async getWBSLevelNameErrorString(indexNumber: number): Promise<string> {
    return await this.wbsLevelNameError.get(indexNumber).getText();
  };

  public async clickWBSLevelNameTextInputField(indexNumber: number) {
    await this.wbsLevelNameTextInput.get(indexNumber).click();
  };

  public async clearWBSLevelNameTextInputField(indexNumber: number) {
    await this.clickWBSLevelNameTextInputField(indexNumber);
    await this.getExistingWBSLevelNamesList();

    for (let i = 0; i < WBSGlobals.wbsLevelNames[indexNumber].length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterWBSLevelNameValue(indexNumber: number, value: string) {
    await this.clearWBSLevelNameTextInputField(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(value);
  };

  public async getWBSLevelNameValue(indexNumber: number): Promise<string> {
    return await this.wbsLevelNameTextInput.get(indexNumber).getAttribute("title");
  };

  public async editAWBSLevelNameTextInputField(indexNumber: number, value: string) {
    await this.enterWBSLevelNameValue(indexNumber, value);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getCreateButtonText(): Promise<string> {
    return await this.createButtonText.getText();
  };

}