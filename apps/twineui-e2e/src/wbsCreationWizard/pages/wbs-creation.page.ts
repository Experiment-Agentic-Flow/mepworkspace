import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { protractor } from "protractor/built/ptor";
import { WBSGlobals } from "../../globals/wbs-global";

const wbsItemsPage = new WBSItemsPage();

const jsonCommon = require('../../common/testData/data.json');

export class WBSCreationPage {
  static timeout = 30000;

  wbsName = element(by.id("name"));
  wbsNameBar = element(by.id("nameBar"));
  wbsNameError = element(by.id("nameError"));
  wbsHierarchyLevelsInput = element(by.id("wbs-hierarchy-input"));
  wbsHierarchyLevelsInputBar = element(by.id("wbs-hierarchy-inputBar"));
  wbsHierarchyInputError = element(by.id("wbs-hierarchy-inputError"));
  plusSpinner = element(by.className("ticons ticons-add plus-minus-icon"));
  createButton = element(by.id("createButton"));
  escButton = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escButtonText = element(by.id("esc-text"));

  public async clickCreateButton() {
    await this.createButton.click();
    await browserWaitUntilVisibilityOf(wbsItemsPage.breadcrumb, WBSCreationPage.timeout);
  };

  public async enterNewWBSName(newName: string = generateUniqueName()) {
    await this.clearTheWBSName();
    await this.wbsName.sendKeys(newName);
  };

  public async getWBSName(): Promise<string> {
    return WBSGlobals.wbsName = await this.wbsName.getText();
  };

  public async editWBSName() {
    await this.enterNewWBSName();
    await this.getWBSName();
  };

  public async clearTheWBSName() {
    await this.wbsName.click();

    for (let i = 36; i > 0; i--) {
      await this.wbsName.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async clearTheWBSLevelsCount() {
    await this.wbsName.click();

    for (let i = 1; i > 0; i--) {
      await this.wbsHierarchyLevelsInput.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterWBSLevelCount(value: number) {
    await this.clearTheWBSLevelsCount();
    await this.wbsHierarchyLevelsInput.sendKeys(value, protractor.Key.TAB);
  };

  public async getWBSLevelsCount(): Promise<number> {
    let result = await this.wbsHierarchyLevelsInput.getAttribute("ng-reflect-model");
    return WBSGlobals.appliedWBSLevels = await Number.parseInt(result);
  };

  public async editWBSLevels(value: number) {
    await this.enterWBSLevelCount(value);
    await this.getWBSLevelsCount();
  };

  public async clickEscButton() {
    await browserWaitUntilVisibilityOf(this.escButton, WBSCreationPage.timeout);
    await this.escButton.click();
  };

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled();
  };

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.wbsNameBar.getCssValue("border-bottom-color");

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
    let result = await this.wbsNameBar.getCssValue("border-bottom-color");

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

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOne(): Promise<boolean> {
    await this.getWBSName();
    if (WBSGlobals.wbsName.length === 36) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getEscButtonText(): Promise<string> {
    return await this.escButtonText.getText();
  };

  public async incrementWBSHierarchyLevels(): Promise<void> {
    
  };

}