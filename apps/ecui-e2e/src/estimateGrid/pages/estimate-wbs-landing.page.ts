import { element, by, browser, protractor } from 'protractor';
import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { EstimateRightPanelPage } from './right-panel.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateWBSGlobals } from '../../globals/estimate-wbs-globals';
import { WBSGlobals } from "../../globals/wbs-global";
import { EstimateLandingPage } from '../../estimateLandingPage/pages/estimate-landing-page.page';

const estimateRightPanelPage = new EstimateRightPanelPage();

const jsonEstimateGridData = require('../testData/data.json');
const jsonWBSItemsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class EstimateWBSLandingPage {
  static timeout = 30000;
  
  estimateNameBreadcrumb = element(by.id('bcrumb0'));
  estimateWBSBreadcrumb = element(by.id('bcrumb1'));
  estimateWBSNameBreadcrumb = element(by.id('bcrumb2'));
  addLevel1Button = element(by.id('wbs-level-addButton'));
  estimateWBSHierarchyLevelsApplied = element(by.id('wbs-hierarchy-levels-applied'));
  expandCollapseIcon = element.all(by.id('wbs-expand-collapse-icon'));
  addChildLevelButton = element.all(by.id('wbs-child-level-add'));
  estimateWBSCodeBar = element(by.xpath("//div[@id='wbs-code']//child::text-input//child::div[contains(@id,'Bar')]"));
  estimateWBSCodeField = element.all(by.id('wbs-code'));
  estimateWBSCodeTextInput = element(by.css('input[id*="wbs-code-"]'));
  estimateWBSDescriptionBar = element(
    by.xpath("//div[@id='wbs-description']//child::text-input//child::div[contains(@id,'Bar')]")
  );
  estimateWBSDescriptionField = element.all(by.css("div[class='col-6 pl-2 text-left'][id='wbs-description']"));
  estimateWBSDescriptionTextInput = element(by.css('input[id*="wbs-desc-"]'));
  gearIcon = element(by.id('wbs-settingsButton'));
  gearPanel = element(by.css("div[class='side-panel-show']"));
  gearPanelEstimateWBSNameInput = element(by.id('name'));
  gearPanelEstimateWBSNameBar = element(by.id('nameBar'));
  estimateWBSLevelNameTextInput = element.all(by.css("input[id*='wbsType']"));
  estimateWBSLevelNameBar = element.all(by.id('wbsTypeLevelBar'));
  estimateWBSlevelError = element.all(by.className('speech-bubble speech-bubble-overlay'));
  codeDescriptionError = element(by.className('speech-bubble speech-bubble-overlay'));
  snackBar = element(by.id('snackbar'));
  snackBarText = element(by.id('snackbar-text'));
  moreButton = element.all(by.id('Wbs-more-menuButton'));
  moreMenu = element.all(by.id('Wbs-more-menuList'));
  moreMenuItems = element.all(by.id('bsdropdown-noroute-item-Delete'));
  levelRows = element.all(by.className('wbs-row row align-items-center pl-2 pr-2'));
  levelNames = element.all(by.id('wbs-name'));
  estimateWBSLevelNameInfoIcon = element.all(by.css("div[id*='wbsType'] div i"));

  public async clickEstimateWBSBreadcrumb() {
    await browserWaitUntilElementIsClickable(this.estimateWBSBreadcrumb, EstimateWBSLandingPage.timeout);
    await this.estimateWBSBreadcrumb.click();
    await waitForTextToBePresentInElement(
      estimateRightPanelPage.sidePanelTitle,
      jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle
    );
  }

  public async clickEstimateNameWBSBreadcrumb() {
    await browserWaitUntilElementIsClickable(this.estimateNameBreadcrumb, EstimateWBSLandingPage.timeout);
    await this.estimateNameBreadcrumb.click();
    await waitForTextToBePresentInElement(
      estimateRightPanelPage.sidePanelTitle,
      jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle
    );
  }
  public async isAddLevelButtonEnabled(): Promise<boolean> {
    return await this.addLevel1Button.isEnabled();
  }

  public async isEstimateWBSCodeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.estimateWBSCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSCodeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateWBSCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSCodeFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.estimateWBSCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getEstimateWBSTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.estimateWBSNameBreadcrumb, EstimateWBSLandingPage.timeout);
    return await this.estimateWBSNameBreadcrumb.getText();
  }

  public async getEstimateNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(EstimateWBSGlobals.estimateBreadcrumb, EstimateWBSLandingPage.timeout);
    return await EstimateWBSGlobals.estimateBreadcrumb.getText();
  }

  public async getEstimateWBSHierarchyLevelsApplied(): Promise<number> {
    const retrievedString = await this.estimateWBSHierarchyLevelsApplied.getText();
    const splittedString = await retrievedString.split(': ');
    return await Number.parseInt(splittedString[1], 10);
  }

  public async isExpandCollapseIconDisplayed(indexNumber: number): Promise<boolean> {
    return await this.expandCollapseIcon
      .get(indexNumber)
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async clickExpandCollapseIcon(indexNumber: number) {
    await this.expandCollapseIcon.get(indexNumber).click();
  }

  public async isAddChildLevelButtonEnabled(indexNumber: number): Promise<boolean> {
    const result = await this.addChildLevelButton.get(indexNumber).getAttribute('disabled');
    if (result === 'false') {
      return true;
    } else {
      return false;
    }
  }

  public async clickAddChildLevelButton(indexNumber: number) {
    await this.addChildLevelButton.get(indexNumber).click();
  }

  public async isAddChildLevelButtonDisplayed(indexNumber: number): Promise<boolean> {
    return await this.addChildLevelButton
      .get(indexNumber)
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async isEstimateWBSDescriptionFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.estimateWBSDescriptionBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSDescriptionFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateWBSDescriptionBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSDescriptionFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.estimateWBSDescriptionBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getEstimateWBSDescriptionErrorString(): Promise<string> {
    return await this.codeDescriptionError.getText();
  }

  public async clickGearIcon() {
    await browserWaitUntilElementIsClickable(this.gearIcon, EstimateLandingPage.timeout);
    await this.gearIcon.click();
  }

  public async isGearPanelDisplayed(): Promise<boolean> {
    return await this.gearPanel.isDisplayed();
  }

  public async clearEstimateWBSNameGearPanel() {
    await this.gearPanelEstimateWBSNameInput.click();
    await this.getEstimateWBSNameGearPanel();
    for (let i = EstimateWBSGlobals.estimateWBSName.length; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async getEstimateWBSNameGearPanel(): Promise<string> {
    const text = await this.gearPanelEstimateWBSNameInput.getAttribute('title');
    return (EstimateWBSGlobals.estimateWBSName = await this.gearPanelEstimateWBSNameInput.getAttribute('title'));
  }

  public async getWBSNameErrorStringGearPanel(): Promise<string> {
    return await this.estimateWBSlevelError.get(0).getText();
  }

  public async isEstimateWBSNameFieldBorderBottomBlueGearPanel(): Promise<boolean> {
    const result = await this.gearPanelEstimateWBSNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSNameFieldBorderBottomWhiteGearPanel(): Promise<boolean> {
    const result = await this.gearPanelEstimateWBSNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom1) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSNameFieldBorderBottomRedGearPanel(): Promise<boolean> {
    const result = await this.gearPanelEstimateWBSNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clearEstimateWBSLevelNameTextInputFieldGearPanel(indexNumber: number) {
    await this.estimateWBSLevelNameTextInput.get(indexNumber).click();
    await this.getExistingEstimateWBSLevelNamesListFromGearPanel();
    for (let i = EstimateWBSGlobals.estimateWBSLevelNames[indexNumber].length; i > 0; i--) {
      await this.estimateWBSLevelNameTextInput.get(indexNumber).sendKeys(protractor.Key.BACK_SPACE);
      await this.estimateWBSLevelNameTextInput.get(indexNumber).sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterEstimateWBSLevelNameValueGearPanel(indexNumber: number, value: string) {
    await this.estimateWBSLevelNameTextInput.get(indexNumber).sendKeys(value);
  }

  public async editEstimateWBSLevelNameTextInputFieldGearPanel(indexNumber: number, value: string) {
   await this.clearEstimateWBSLevelNameTextInputFieldGearPanel(indexNumber);
    await this.enterEstimateWBSLevelNameValueGearPanel(indexNumber, value);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  }

  public async getExistingEstimateWBSLevelNamesListFromGearPanel(): Promise<any> {
    EstimateWBSGlobals.estimateWBSLevelNames = await new Array();
    await this.estimateWBSLevelNameTextInput.each(async estimateWbsLevelName => {
      await browser.executeScript(
        'var len = document.getElementsByTagName("input").length-1; var ele = document.getElementsByTagName("input")[len]; ele.scrollIntoView();'
      );
      await estimateWbsLevelName.getAttribute('title').then(async levelName => {
        await EstimateWBSGlobals.estimateWBSLevelNames.push(levelName);
      });
    });
    return await EstimateWBSGlobals.estimateWBSLevelNames;
  }

  public async getEstimateWBSCodeErrorString(): Promise<string> {
    return await this.codeDescriptionError.getText();
  }

  public async clickAddLevel1Button() {
    await this.addLevel1Button.click();
  }

  public async clickEstimateWBSLevelRowMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
  }

  public async clickEstimateWBSLevelRowMoreDeleteOption(indexNumber: number) {
    const result = await this.moreMenu.get(indexNumber).isDisplayed();
    if (result === false) {
      await this.clickEstimateWBSLevelRowMoreButton(indexNumber);
    }
    await this.moreMenuItems.get(indexNumber).click();
    await browser.sleep(2000);
  }

  public async retrieveCount(): Promise<number> {
    return await this.levelRows.count();
  }

  public async addMultipleChildrenUnderEachParentLevel(
    setsToBeDefined: number,
    noOfHierarchyLevels: number,
    noOfChildsToBeAddedUnderAParent: number
  ) {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
    await browser.sleep(4000);

    for (let i = 0; i < setsToBeDefined; i++) {
      for (let j = 0; j < noOfHierarchyLevels - 1; j++) {
        for (let k = 0; k < noOfChildsToBeAddedUnderAParent; k++) {
          await this.addChildLevelButton.get(i + j).click();

          if (k === 2) {
            await browser.driver
              .switchTo()
              .activeElement()
              .sendKeys(
                generateUniqueName(4, 'numeric'),
                protractor.Key.TAB,
                generateUniqueName(4),
                protractor.Key.TAB
              );
          } else if (k > 2) {
            await browser.driver
              .switchTo()
              .activeElement()
              .sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
          } else {
            await browser.driver
              .switchTo()
              .activeElement()
              .sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
          }

          await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
          await browser.sleep(4000);
        }
      }

      if (i < setsToBeDefined - 1) {
        await this.addLevel1Button.click();

        if (i === 1) {
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(generateUniqueName(4, 'numeric'), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        } else if (i > 1) {
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        } else {
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        }

        await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
        await browser.sleep(4000);
      }
    }
  }

  public async getItemCodeAndDescriptionOfEstimateWorkBreakdown(indexNumber: number) {
    await this.clickEstimateWBSCode(indexNumber);
    await this.getEstimateWBSCode();
    await this.getEstimateWBSDescription();
  }

  public async clickEstimateWBSCode(indexNumber: number) {
    await this.estimateWBSCodeField.get(indexNumber).click();
  }

  public async clickEstimateWBSDescription(indexNumber: number) {
    await this.estimateWBSDescriptionField.get(indexNumber).click();
  }

  public async clearEstimateWBSCode(index: number) {
    await browser.sleep(1000);
    const result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.clickEstimateWBSCode(index);
    await this.getEstimateWBSCode();
    for (let i = EstimateWBSGlobals.estimateWBSCode.length; i > 0; i--) {
      await this.estimateWBSCodeTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.estimateWBSCodeTextInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterEstimateWBSCode(code: string = generateUniqueName(4)) {
    await this.estimateWBSCodeTextInput.sendKeys(code);
  }

  public async getEstimateWBSCode(): Promise<string> {
    return (EstimateWBSGlobals.estimateWBSCode = await this.estimateWBSCodeTextInput.getAttribute('title'));
  }

  public async editEstimateWBSCode(code: string, index: number) {
    await this.clearEstimateWBSCode(index);
    await this.enterEstimateWBSCode(code);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getEstimateWBSCode();
  }

  public async clearEstimateWBSDescription(index: number) {
    await browser.sleep(1000);
    const result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.clickEstimateWBSDescription(index);
    await this.getEstimateWBSDescription();
    for (let i = EstimateWBSGlobals.estimateWBSDescription.length; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterEstimateWBSDescription(code: string = generateUniqueName(4)) {
    await this.estimateWBSDescriptionTextInput.sendKeys(code);
  }

  public async getEstimateWBSDescription(): Promise<string> {
    return (EstimateWBSGlobals.estimateWBSDescription = await this.estimateWBSDescriptionTextInput.getAttribute(
      'title'
    ));
  }

  public async editEstimateWBSDescription(description: string, index: number) {
    await this.clearEstimateWBSDescription(index);
    await this.enterEstimateWBSDescription(description);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getEstimateWBSDescription();
  }

  public async isEstimateWBSItemRowExpanded(indexNumber): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }
    else {
      return false;
    }
  }

  public async isEstimateWBSItemRowCollapsed(indexNumber): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_right") {
      return true;
    }
    else {
      return false;
    }
  }

  public async getEstimateWBSLevelNameGearPanel(indexNumber: number): Promise<string> {
    return await this.estimateWBSLevelNameTextInput.get(indexNumber).getAttribute("title");
  };

  public async getEstimateWBSLevelNameValueFromWBSTable(indexNumber: number): Promise<string> {
    return await this.levelNames.get(indexNumber).getAttribute("title");
  };

  public async getEstimateWBSLevelNameDuplicateErrorsCountGearPanel(): Promise<number> {
    return await this.estimateWBSLevelNameInfoIcon.count();
  };

  public async enterEstimateWBSNameGearPanel(newName: string = generateUniqueName(4)) {
    await this.gearPanelEstimateWBSNameInput.sendKeys(newName);
  };

  public async editEstimateWBSNameGearPanel(newName: string = generateUniqueName(4)) {
    await this.clearEstimateWBSNameGearPanel();
    await this.enterEstimateWBSNameGearPanel(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getEstimateWBSNameGearPanel();
  };

  public async isEstimateWBSLevelNameBorderBottomRedGearPanel(indexNumber: number): Promise<boolean> {
    const result = await this.estimateWBSLevelNameBar.get(indexNumber).getCssValue('border-bottom');

    if (result === jsonEstimateGridData.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonEstimateGridData.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSLevelNameBorderBottomBlueGearPanel(indexNumber: number): Promise<boolean> {
    const result = await this.estimateWBSLevelNameBar.get(indexNumber).getCssValue('border-bottom');
    if (result === jsonEstimateGridData.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonEstimateGridData.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

}
