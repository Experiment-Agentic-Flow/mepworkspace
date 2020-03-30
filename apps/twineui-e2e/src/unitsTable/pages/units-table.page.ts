import { element, by, browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { pageScrollTop } from "../../common/utils/page-scroll-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonUnitsTableData = require('../testData/data.json');

export class UnitsTablePage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbUnitsTableName = element(by.id("bcrumb1"));
  addButton = element(by.id("add-itemButton"));
  unitRows = element.all(by.className("row align-items-center p-2 text-center"));
  unitField = element.all(by.id("unit-name"));
  unitBorderBottom = element.all(by.css("div[id*='unit-'][class='text-input-div-medium text-input-div-flat-border']"));
  unitFieldError = element(by.css("span[id*='unit'][class='speech-bubble speech-bubble-overlay']"));
  aliasesFieldError = element(by.css("span[id*='unit-aliases-'][class='speech-bubble speech-bubble-overlay']"));
  descriptionFieldError = element(by.css("span[id*='unit-name-'][class='speech-bubble speech-bubble-overlay']"));
  undefinedUnitBar = element(by.id("unit-undefinedBar"));
  undefinedUnitError = element(by.id("unit-undefinedError"));
  aliasesField = element.all(by.id("unit-aliases"));
  aliasesBorderBottom = element(by.css("div[id*='unit-aliases-'][class='text-input-div-medium text-input-div-flat-border']"));
  descriptionField = element.all(by.id("unit-description"));
  descriptionBorderBottom = element(by.css("div[id*='unit-name-'][class='text-input-div-medium text-input-div-flat-border']"));
  unitTextInput = element(by.css("div[id='unit-name'] text-input div input[id*='unit-']"));
  newUnitTextInput = element(by.id("unit-undefined"));
  aliasesTextInput = element(by.css("input[id*='unit-aliases-']"));
  descriptionTextInput = element(by.css("input[id*='unit-name-']"));
  expandCollapseIcon = element.all(by.css("i[class*='ticons ticons-chevron_']"));
  undefinedUnitTypeSelected = element(by.id("unit-typeundefinedSel"));
  undefinedUnitSystemCombobox = element(by.id("unit-systemundefinedButton"));
  defaultConversionUnitUndefined = element(by.id("default-conversion-unitundefinedButton"));
  defaultConversionUnitUndefinedSelected = element(by.id("default-conversion-unitundefinedSel"));
  convertFromNumericValueUndefined = element(by.id("textConvertFromundefined"));
  convertToNumericValueUndefined = element(by.id("textConvertToundefined"));
  convertFromUnit = element(by.css("input[id*='textConvertDisable']"));
  unitTypeCombobox = element(by.css("button[id*='unit-type']"));
  unitSystemCombobox = element(by.css("button[id*='unit-system']"));
  defaultConversionUnitCombobox = element(by.css("button[id*='default-conversion-unit']"));
  convertFromNumericInput = element(by.css("input[id*='textConvertFrom']"));
  convertToNumericInput = element(by.css("input[id*='textConvertTo']"));
  convertToCombobox = element(by.css("button[id*='convert-to']"));
  snackBar = element(by.id("snackbar-text"));
  snackBarUndo = element(by.css("table[id='snackbar'] tr td:nth-child(2) span"));

  public async getUnitsTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbUnitsTableName, UnitsTablePage.timeout);
    return await this.bcrumbUnitsTableName.getText();
  };

  public async clickBreadcrumb() {
    await browser.sleep(3000);
    await this.breadcrumb.click();
  };

  public async getUnitsNameList(): Promise<any> {
    await browser.sleep(4000);
    UnitsTableGlobals.unitsNameList = await new Array();
    await this.expandCollapseIcon.each(async (icon) => {
      await browser.sleep(1000);
      await icon.click();
      let unitName = await this.unitTextInput.getAttribute('title');
      await UnitsTableGlobals.unitsNameList.push(unitName.toLocaleLowerCase());
    })
    await pageScrollTop();
    return await UnitsTableGlobals.unitsNameList.sort();
  };


  public async getUnitsAliasesList(): Promise<any> {
    await browser.sleep(4000);
    UnitsTableGlobals.unitsAliasesList = await new Array();
    await this.expandCollapseIcon.each(async (icon) => {
      await browser.sleep(1000);
      await browser.actions().mouseMove(icon);
      await icon.click();
      let aliases = await this.aliasesTextInput.getAttribute('title');
      if (aliases !== '') {
        if (aliases.includes(', ')) {
          let eachAlias = await aliases.split(', ');
          let arrLength = await eachAlias.length;
          for (let i = 0; i < arrLength; i++) {
            await UnitsTableGlobals.unitsAliasesList.push(eachAlias[i].toLocaleLowerCase());
          }
        }
        else {
          await UnitsTableGlobals.unitsAliasesList.push(aliases.toLocaleLowerCase());
        }
      }
    })
    return await UnitsTableGlobals.unitsAliasesList.sort();
  };

  public async getUnitsList(): Promise<any> {
    await this.getUnitsNameList();
    await this.getUnitsAliasesList();
    UnitsTableGlobals.unitsList = await UnitsTableGlobals.unitsNameList.concat(UnitsTableGlobals.unitsAliasesList);
    await console.log(UnitsTableGlobals.unitsList.sort());
    return await UnitsTableGlobals.unitsList.sort();
  };

  public async clickUnitField(indexNumber: number) {
    await this.unitField.get(indexNumber).click();
  };

  public async clickAliasesField(indexNumber: number) {
    await this.aliasesField.get(indexNumber).click();
  };

  public async clearTheUnitField(indexNumber: number) {
    await this.clickUnitField(indexNumber);
    await this.getUnitText(indexNumber);
    await browser.sleep(2000);

    for (let i = UnitsTableGlobals.unit.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    }
  };

  public async clearTheAliasesField(indexNumber: number) {
    await this.clickAliasesField(indexNumber);
    await this.getAliasesFromAUnitOfMeasure(indexNumber);
    await browser.sleep(2000);

    for (let i = UnitsTableGlobals.aliasesForAUnitOfMeasure.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewUnit(indexNumber: number, unit: string = generateUniqueName(4)) {
    await this.unitField.get(indexNumber).click();
    await this.unitTextInput.sendKeys(unit);
  };

  public async editUnitField(indexNumber: number, unit: string = generateUniqueName(4)) {
    await this.clearTheUnitField(indexNumber);
    await this.enterNewUnit(indexNumber, unit);
    await this.getUnitText(indexNumber);
  };

  public async enterNewAliases(indexNumber: number, numberOfAliasesToBeDefined: number = 1, alias: string = generateUniqueName(4)) {
    await this.aliasesField.get(indexNumber).click();

    if (numberOfAliasesToBeDefined > 1) {
      for (let i = 1; i <= numberOfAliasesToBeDefined; i++) {
        if (i === numberOfAliasesToBeDefined) {
          await this.aliasesTextInput.sendKeys(generateUniqueName(4));
        }
        else {
          await this.aliasesTextInput.sendKeys(generateUniqueName(4) + ",");
        }
      }
    }
    else {
      await this.aliasesTextInput.sendKeys(alias);
    }
  };


  public async getAliasesFromAUnitOfMeasure(indexNumber: number): Promise<string[]> {
    await this.clickAliasesField(indexNumber);
    UnitsTableGlobals.aliasesForAUnitOfMeasure =  await this.aliasesTextInput.getAttribute("title");
    UnitsTableGlobals.aliases = await UnitsTableGlobals.aliasesForAUnitOfMeasure.split(",");
    return await UnitsTableGlobals.aliases;
  };

  public async getSnackbarText(): Promise<string> {
    return await this.snackBar.getText();
  };

  public async getUnitText(indexNumber: number): Promise<string> {
    await this.clickUnitField(indexNumber)
    return UnitsTableGlobals.unit = await this.unitTextInput.getAttribute("title");
  };

  public async editAliasesField(indexNumber: number, numberOfAliasesToBeDefined: number = 1, alias: string = generateUniqueName(4)) {
    await this.clearTheAliasesField(indexNumber);
    await this.enterNewAliases(indexNumber, numberOfAliasesToBeDefined, alias);
    await this.getAliasesFromAUnitOfMeasure(indexNumber);
  };

  public async clickDescriptionField(indexNumber: number) {
    await this.descriptionField.get(indexNumber).click();
  };

  public async clearTheDescriptionField(indexNumber: number) {
    await this.clickDescriptionField(indexNumber);
    await this.getDescriptionFromAUnitOfMeasure(indexNumber);
    await browser.sleep(2000);

    for (let i = UnitsTableGlobals.unitDescription.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewDescription(indexNumber: number, description: string = generateUniqueName(4)) {
    await this.descriptionField.get(indexNumber).click();
    await this.descriptionTextInput.sendKeys(description);
  };

  public async getDescriptionFromAUnitOfMeasure(indexNumber: number): Promise<string> {
    await this.clickDescriptionField(indexNumber)
    return UnitsTableGlobals.unitDescription = await this.descriptionTextInput.getAttribute("title");
  };

  public async editDescriptionField(indexNumber: number, description: string = generateUniqueName(4)) {
    await this.clearTheDescriptionField(indexNumber);
    await this.enterNewDescription(indexNumber, description);
    await this.getDescriptionFromAUnitOfMeasure(indexNumber);
  };

  public async getListOfBaseUnits(): Promise<string[]> {
    const arr = [];
    for (let i = 0; i <= 4; i++) {
      await this.clickAliasesField(i);
      let text = await this.unitTextInput.getAttribute("title");
      await arr.push(text);
    }
    return await arr;
  };

  public async clickExpandCollapseIcon(indexNumber: number) {
    await this.expandCollapseIcon.get(indexNumber).click();
  };

  public async isAUnitRowExpanded(indexNumber: number): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickAddButton() {
    await this.addButton.click();
  };

  public async addNewUnit(unit: string = generateUniqueName(4)) {
    await this.clickAddButton();
    await browser.driver.switchTo().activeElement().sendKeys(unit, protractor.Key.TAB);
    await waitForTextToBePresentInElement(this.snackBar, jsonUnitsTableData.snackbarText.addUnit);
    await browser.sleep(5000);
  };

  public async isAddButtonEnabled(): Promise<boolean> {
    return await this.addButton.isEnabled();
  };

  public async isANewUnitRowAdded(): Promise<boolean> {
    return await this.newUnitTextInput.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isAnAliasesFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.aliasesBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isAnAliasesFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.aliasesBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUndefinedUnitDisplayed(): Promise<boolean> {
    return await this.undefinedUnitBar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isUnitFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.unitBorderBottom.first().getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUnitFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.unitBorderBottom.first().getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUnitDescriptionFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.descriptionBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUnitDescriptionFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.descriptionBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUndefinedUnitFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.undefinedUnitBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isUndefinedUnitFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.undefinedUnitBar.getCssValue("border-bottom-color");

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

  public async getUndefinedUnitErrorString(): Promise<string> {
    return await this.undefinedUnitError.getText();
  };

  public async getUnitFieldErrorString(): Promise<string> {
    return await this.unitFieldError.getText();
  };

  public async getAliasesFieldErrorString(): Promise<string> {
    return await this.aliasesFieldError.getText();
  };

  public async getUnitDescriptionFieldErrorString(): Promise<string> {
    return await this.descriptionFieldError.getText();
  };

  public async getUnitRowsCount(): Promise<number> {
    return UnitsTableGlobals.unitRowsCount = await this.unitRows.count();
  };

  public async getUndefinedUnitTypeSelectedValue(): Promise<string> {
    return await this.undefinedUnitTypeSelected.getText();
  };

  public async isUndefinedUnitSystemComboboxEnabled(): Promise<boolean> {
    return await this.undefinedUnitSystemCombobox.isEnabled();
  };

  public async getUndefinedUnitSystemSelectedValue(): Promise<string> {
    return await this.undefinedUnitSystemCombobox.getText();
  };

  public async isDefaultConversionUnitComboboxUndefinedEnabled(): Promise<boolean> {
    return await this.defaultConversionUnitUndefined.isEnabled();
  };

  public async getDefaultConversionUnitUndefinedSelectedValue(): Promise<string> {
    return await this.undefinedUnitSystemCombobox.getText();
  };

  public async getConvertFromValueOfAnUndefinedUnit(): Promise<number> {
    const result = await this.convertFromNumericValueUndefined.getAttribute("title");
    return await Number.parseInt(result);
  };

  public async getConvertToValueOfAnUndefinedUnit(): Promise<number> {
    const result = await this.convertToNumericValueUndefined.getAttribute("title");
    return await Number.parseInt(result);
  };

  public async isConvertFromUnitEnabled(): Promise<boolean> {
    return await this.convertFromUnit.isEnabled();
  };

  public async getConvertFromUnitValue(): Promise<string> {
    return await this.convertFromUnit.getAttribute("title");
  };

  public async getTheStateOfEachBaseUnitRowDOMElement(): Promise<boolean[]> {
    let arr: boolean[] = [];
    const result1 = await this.unitTextInput.isEnabled();
    const result2 = await this.unitTypeCombobox.isEnabled();
    const result3 = await this.unitSystemCombobox.isEnabled();
    const result4 = await this.defaultConversionUnitCombobox.isEnabled();
    const result5 = await this.convertFromNumericInput.isEnabled();
    const result6 = await this.convertFromUnit.isEnabled();
    const result7 = await this.convertToNumericInput.isEnabled();
    const result8 = await this.convertToCombobox.isEnabled();
    arr = await [result1, result2, result3, result4, result5, result6, result7, result8];
    return await arr;
  };

  public async isAllTheFieldsExceptForAliasAndDesDisabledForABaseUnit(): Promise<boolean> {
    const results = await this.getTheStateOfEachBaseUnitRowDOMElement();
    return results.every(result => !result)
  };

}