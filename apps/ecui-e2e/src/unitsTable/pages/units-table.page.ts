import { element, by, browser, protractor, promise } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { pageScrollTop } from "../../common/utils/page-scroll-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { async } from "q";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const systemLevelTablePage = new SystemLevelTablePage();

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
  unitTypeDropdownList = element(by.css("ul[id*='unit-type']"));
  defaultConversionUnitDropdownList = element(by.css("ul[id*='default-conversion-unit']"));
  convertToDropdownList = element(by.css("ul[id*='convert-to']"));
  unitSystemDropdownList = element(by.css("ul[id*='unit-system']"));
  unitTypeListItems = element.all(by.css("ul[id*='unit-type'] li a"));
  unitSystemListItems = element.all(by.css("ul[id*='unit-system'] li a"));
  defaultConversionUnitListItems = element.all(by.css("ul[id*='default-conversion-unit'] li a"));
  convertToDropDownListItems = element.all(by.css("ul[id*='convert-to'] li a"));
  unitTypeSelected = element(by.css("div[id*='unit-type'][class='useEllipses']"));
  unitSystemSelected = element(by.css("div[id*='unit-system'][class='useEllipses']"));
  disabledUnitSystemSelected = element(by.css("div[id*='unit-system'][class='useEllipses disabled']"));
  convertToSelected = element(by.css("div[id*='convert-to'][class='useEllipses']"));
  defaultConUnitSelected = element(by.css("div[id*='default-conversion-unit'][class='useEllipses']"));
  disabledDefaultConUnitSelected = element(by.css("div[id*='default-conversion-unit'][class='useEllipses disabled']"));
  unitSystemCombobox = element(by.css("button[id*='unit-system']"));
  defaultConversionUnitCombobox = element(by.css("button[id*='default-conversion-unit']"));
  convertFromNumericInput = element(by.css("input[id*='textConvertFrom']"));
  convertToNumericInput = element(by.css("input[id*='textConvertTo']"));
  convertFromNumericInputBorderBottom = element(by.css("div[id*='textConvertFrom'][class='text-input-div-medium text-input-div-flat-border']"));
  convertToNumericInputBorderBottom = element(by.css("div[id*='textConvertTo'][class='text-input-div-medium text-input-div-flat-border']"));
  convertToCombobox = element(by.css("button[id*='convert-to']"));
  snackBar = element(by.id("snackbar-text"));
  snackBarUndo = element(by.css("table[id='snackbar'] tr td:nth-child(2) span"));
  moreButton = element.all(by.css("button[id*='unit-more-menu']"));
  deleteButton = element.all(by.id("bsdropdown-noroute-item-Delete"));
  moreMenu = element.all(by.css("ul[id*='unit-more-menu']"));
  cannotDeleteUnitDialog = element(by.id("dialog-unitCantDeleteModal"));
  cannotDeleteUnitDialogTitle = element(by.id("title-unitCantDeleteModal"));
  cannotDeleteUnitDialogDescription = element(by.id("paragraphs-unitCantDeleteModal"));
  cannotDeleteUnitDialogOkButton = element(by.id("buttons-unitCantDeleteModal"));
  unitNames = element.all(by.id("unit-name"));
  unitAliases = element.all(by.id("unit-aliases"));

  public async getUnitsTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbUnitsTableName, UnitsTablePage.timeout);
    return await this.bcrumbUnitsTableName.getText();
  };

  public async clickBreadcrumb() {
    await this.breadcrumb.click();
    await browserWaitUntilElementIsClickable(systemLevelTablePage.newTablebutton, UnitsTablePage.timeout);
  };

  public async getUnitsNameList(): Promise<any> {
    UnitsTableGlobals.unitsNameList = await new Array();
    await this.unitNames.each(async (name) => {
      await browser.actions().mouseMove(name).perform();
      const eachName = await name.getText();
      await UnitsTableGlobals.unitsNameList.push(eachName.toLocaleLowerCase());
    })
    await pageScrollTop();
    return await UnitsTableGlobals.unitsNameList.sort();
  };


  public async getUnitsAliasesList(): Promise<any> {
    UnitsTableGlobals.unitsAliasesList = await new Array();
    await this.unitAliases.each(async (aliasesForAnUnit) => {
      await browser.actions().mouseMove(aliasesForAnUnit);
      const aliases = await aliasesForAnUnit.getText();
      if (aliases !== '') {
        if (aliases.includes(', ')) {
          const eachAlias = await aliases.split(', ');
          const arrLength = await eachAlias.length;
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
    UnitsTableGlobals.aliasesForAUnitOfMeasure = await this.aliasesTextInput.getAttribute("title");
    UnitsTableGlobals.aliases = await UnitsTableGlobals.aliasesForAUnitOfMeasure.split(",");
    return await UnitsTableGlobals.aliases;
  };

  public async getSnackbarText(): Promise<string> {
    return await this.snackBar.getText();
  };

  public async getUnitText(indexNumber: number): Promise<string> {
    await this.clickUnitField(indexNumber);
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
      const text = await this.unitTextInput.getAttribute("title");
      await arr.push(text);
    }
    return await arr;
  };

  public async clickExpandCollapseIcon(indexNumber: number) {
    await this.expandCollapseIcon.get(indexNumber).click();
    await browser.sleep(2000);
  };

  public async expandAUnitRow(indexNumber: number) {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result !== "ticons ticons-chevron_down") {
      await this.expandCollapseIcon.get(indexNumber).click();
    }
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

  public async addNewUnitWithDesiredTypeAndSystem(unit: string = generateUniqueName(4), typeToBeSelected: string, systemToBeSelected: string) {
    await this.addNewUnit(unit);

    const existingType = await this.getUnitTypeSelectedValue();
    if (existingType !== typeToBeSelected) {
      await this.clickUnitTypeCombobox();
      await this.selectUnitType(typeToBeSelected);
      await browser.sleep(2000);
    }

    const existingSystem = await this.getUnitSystemSelectedValue();
    if (existingSystem !== systemToBeSelected) {
      await this.clickUnitSystemCombobox();
      await this.selectUnitSystem(systemToBeSelected);
      await browser.sleep(2000);
    }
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
    const result = await this.aliasesBorderBottom.getCssValue("border-bottom-color");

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
    const result = await this.aliasesBorderBottom.getCssValue("border-bottom-color");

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
    const result = await this.unitBorderBottom.first().getCssValue("border-bottom-color");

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
    const result = await this.unitBorderBottom.first().getCssValue("border-bottom-color");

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
    const result = await this.descriptionBorderBottom.getCssValue("border-bottom-color");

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

  public async isConvertFromNumericFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.convertFromNumericInputBorderBottom.getCssValue("border-bottom-color");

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

  public async isConvertToNumericFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.convertToNumericInputBorderBottom.getCssValue("border-bottom-color");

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
    const result = await this.descriptionBorderBottom.getCssValue("border-bottom-color");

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
    const result = await this.undefinedUnitBar.getCssValue("border-bottom-color");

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
    const result = await this.undefinedUnitBar.getCssValue("border-bottom-color");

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

  public async getUnitTypeSelectedValue(): Promise<string> {
    return UnitsTableGlobals.selectedUnitType = await this.unitTypeSelected.getText();
  };

  public async getUnitSystemSelectedValue(): Promise<string> {
    return UnitsTableGlobals.selectedUnitSystem = await this.unitSystemSelected.getText();
  };

  public async getUnitSystemInDisabledStateSelectedValue(): Promise<string> {
    return UnitsTableGlobals.selectedUnitSystem = await this.disabledUnitSystemSelected.getText();
  };

  public async getConvertToSelectedValue(): Promise<string> {
    return await this.convertToSelected.getText();
  };

  public async getDefaultConversionUnitSelectedValue(): Promise<string> {
    return await this.defaultConUnitSelected.getText();
  };

  public async getDefaultConversionUnitInDisabledStateSelectedValue(): Promise<string> {
    return await this.disabledDefaultConUnitSelected.getText();
  };

  public async isUndefinedUnitSystemComboboxEnabled(): Promise<boolean> {
    return await this.undefinedUnitSystemCombobox.isEnabled();
  };

  public async isUnitSystemComboboxEnabled(): Promise<boolean> {
    return await this.unitSystemCombobox.isEnabled();
  };

  public async isUnitFieldEnabled(): Promise<boolean> {
    return await this.unitTextInput.isEnabled();
  };

  public async isUnitTypeComboboxEnabled(): Promise<boolean> {
    return await this.unitTypeCombobox.isEnabled();
  };

  public async getUndefinedUnitSystemSelectedValue(): Promise<string> {
    return await this.undefinedUnitSystemCombobox.getText();
  };

  public async isDefaultConversionUnitComboboxUndefinedEnabled(): Promise<boolean> {
    return await this.defaultConversionUnitUndefined.isEnabled();
  };

  public async isDefaultConversionUnitComboboxEnabled(): Promise<boolean> {
    return await this.defaultConversionUnitCombobox.isEnabled();
  };

  public async getDefaultConversionUnitUndefinedSelectedValue(): Promise<string> {
    return await this.undefinedUnitSystemCombobox.getText();
  };

  public async getConvertFromNumericValueOfAnUndefinedUnit(): Promise<number> {
    const result = await this.convertFromNumericValueUndefined.getAttribute("title");
    return await Number.parseInt(result, 10);
  };

  public async getConvertFromNumericValueOfAUnit(): Promise<number> {
    const result = await this.convertFromNumericInput.getAttribute("title");
    return await Number.parseFloat(result);
  };

  public async clickConvertFromNumericField() {
    await this.convertFromNumericInput.click();
  };

  public async clickConvertToNumericField() {
    await this.convertToNumericInput.click();
  };

  public async clearConvertFromNumericValue() {
    await this.clickConvertFromNumericField();
    const result = await this.convertFromNumericInput.getAttribute("title");

    for (let i = result.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async clearConvertToNumericValue() {
    await this.clickConvertToNumericField();
    const result = await this.convertToNumericInput.getAttribute("title");

    for (let i = result.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async enterValueIntoConvertFromNumericInputField(value: number) {
    await this.clickConvertFromNumericField();
    await browser.driver.switchTo().activeElement().sendKeys(value);
  };

  public async enterValueIntoConvertToNumericInputField(value: number) {
    await this.clickConvertToNumericField();
    await browser.driver.switchTo().activeElement().sendKeys(value);
  };

  public async editConvertFromNumericValue(value: number) {
    await this.clearConvertFromNumericValue();
    await this.enterValueIntoConvertFromNumericInputField(value);
  };

  public async editConvertToNumericValue(value: number) {
    await this.clearConvertToNumericValue();
    await this.enterValueIntoConvertToNumericInputField(value);
  };

  public async getConvertToNumericValueOfAnUndefinedUnit(): Promise<number> {
    const result = await this.convertToNumericValueUndefined.getAttribute("title");
    return await Number.parseInt(result, 10);
  };

  public async getConvertToNumericValueOfAUnit(): Promise<number> {
    const result = await this.convertToNumericInput.getAttribute("title");
    return await Number.parseFloat(result);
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

  public async isAllTheFieldsExceptForAliasAndDesDisabledForAUnit(): Promise<boolean> {
    const results = await this.getTheStateOfEachBaseUnitRowDOMElement();
    return results.every(result => !result)
  };

  public async clickUnitTypeCombobox() {
    await this.unitTypeCombobox.click();
    await browserWaitUntilVisibilityOf(this.unitTypeDropdownList, UnitsTablePage.timeout);
  };

  public async clickDefaultConversionUnitCombobox() {
    await this.defaultConversionUnitCombobox.click();
    await browserWaitUntilVisibilityOf(this.defaultConversionUnitDropdownList, UnitsTablePage.timeout);
  };

  public async clickConvertToCombobox() {
    await this.convertToCombobox.click();
    await browserWaitUntilVisibilityOf(this.convertToDropdownList, UnitsTablePage.timeout);
  };

  public async clickUnitSystemCombobox() {
    await this.unitSystemCombobox.click();
    await browserWaitUntilVisibilityOf(this.unitSystemDropdownList, UnitsTablePage.timeout);
  };

  public async getUnitTypeDropDownListItems(): Promise<string[]> {
    const arr = await [];
    await this.unitTypeListItems.each(async (item) => {
      const text = await item.getAttribute("title");
      await arr.push(text);
    });
    return await arr;
  };

  public async getUnitSystemDropDownListItems(): Promise<string[]> {
    const arr = await [];
    await this.unitSystemListItems.each(async (item) => {
      const text = await item.getAttribute("title");
      await arr.push(text);
    });
    return await arr;
  };

  public async getDefaultConversionUnitDropDownListItems(): Promise<string[]> {
    const arr = await [];
    await this.defaultConversionUnitListItems.each(async (item) => {
      const text = await item.getAttribute("title");
      await arr.push(text);
    });
    return await arr;
  };

  public async getConvertToDropDownListItems(): Promise<string[]> {
    const arr = await [];
    await this.convertToDropDownListItems.each(async (item) => {
      const text = await item.getAttribute("title");
      await arr.push(text);
    });
    return await arr;
  };

  public async selectUnitType(typeToBeSelected: string) {
    await this.getUnitTypeSelectedValue();

    if (UnitsTableGlobals.selectedUnitType !== typeToBeSelected) {
      const result = await this.unitTypeDropdownList.isDisplayed();

      if (result === false) {
        await this.clickUnitTypeCombobox();
      }

      await this.unitTypeListItems.filter(async (item) => {
        const availableType = await item.getText();
        return availableType === typeToBeSelected;
      }).click();
      await waitForTextToBePresentInElement(this.unitTypeSelected, typeToBeSelected);
    }
  };

  public async selectUnitSystem(systemToBeSelected: string) {
    await this.getUnitSystemSelectedValue();

    if (UnitsTableGlobals.selectedUnitSystem !== systemToBeSelected) {
      const result = await this.unitSystemDropdownList.isDisplayed();

      if (result === false) {
        await this.clickUnitSystemCombobox();
      }

      await this.unitSystemListItems.filter(async (item) => {
        const availableSystem = await item.getText();
        return availableSystem === systemToBeSelected;
      }).click();
      await waitForTextToBePresentInElement(this.unitTypeSelected, systemToBeSelected);
    }
  };

  public async selectDefaultConversionUnit(unitToBeSelected?: string) {
    const existingConversionUnit = await this.getDefaultConversionUnitSelectedValue();

    if (existingConversionUnit !== unitToBeSelected) {
      const result = await this.defaultConversionUnitDropdownList.isDisplayed();

      if (result === false) {
        await this.clickDefaultConversionUnitCombobox();
        await browser.sleep(2000);
      }

      await this.defaultConversionUnitListItems.filter(async (item) => {
        await browser.actions().mouseMove(item).perform();
        const availableUnit = await item.getText();
        return availableUnit === unitToBeSelected;
      }).click();

      await waitForTextToBePresentInElement(this.unitTypeSelected, unitToBeSelected);
    }
  };

  public async selectConvertToUnit(unitToBeSelected: string) {
    const existingConvertToUnit = await this.getConvertToSelectedValue();

    if (existingConvertToUnit !== unitToBeSelected) {
      const result = await this.convertToDropdownList.isDisplayed();

      if (result === false) {
        await this.clickConvertToCombobox();
        await browser.sleep(2000);
      }

      await this.convertToDropDownListItems.filter(async (item) => {
        await browser.actions().mouseMove(item).perform();
        const availableUnit = await item.getText();
        return availableUnit === unitToBeSelected;
      }).click();

      await waitForTextToBePresentInElement(this.unitTypeSelected, unitToBeSelected);
    }
  };

  public async getTheListOfUnitsOfGivenType(type: string): Promise<string[]> {
    UnitsTableGlobals.listOfUnitsOfGivenType = await [];
    const title = await type;
    const unitsList = element.all(by.xpath("//div[@id='unit-typeName']//child::span[contains(text(),'" + title + "')]//ancestor::div[@class='row align-items-center']//child::div[@id='unit-name']"));
    await unitsList.each(async (item) => {
      const text = await item.getText();
      await UnitsTableGlobals.listOfUnitsOfGivenType.push(text);
    });
    return await UnitsTableGlobals.listOfUnitsOfGivenType;
  };

  public async getListOfUnitOfGivenTypeButOppositeSystem(unitType: string, unitSystem: string): Promise<string[]> {
    UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem = await [];
    const type = await unitType;
    let system: string;
    if (unitSystem === jsonUnitsTableData.expectedText.system[0]) {
      system = await jsonUnitsTableData.expectedText.system[1];
    }
    else {
      system = await jsonUnitsTableData.expectedText.system[0];
    }
    const unitsList = element.all(by.xpath("//div[@id='unit-typeName']//child::span[contains(text(),'" + type + "')]//ancestor::div[@id='unit-type']//following-sibling::div[@id='unit-system']//div[@class='row align-items-center']//div[@id='unit-systemName']//child::span[contains(text(),'" + system + "')]//ancestor::div[@class='row align-items-center']//child::div[@id='unit-name']"));
    await unitsList.each(async (item) => {
      const text = await item.getText();
      await UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem.push(text);
    });
    return await UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem;
  };

  public async clickMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
  };

  public async clickMoreDeleteButton(indexNumber: number) {
    const result = await this.moreMenu.get(indexNumber - 5).isDisplayed();

    if (result === false) {
      await this.clickMoreButton(indexNumber - 5);
      await browser.sleep(1000);
    }

    await this.deleteButton.get(indexNumber - 5).click();
  };

  public async getDeleteSnackbarText(): Promise<string> {
    return await this.snackBar.getText();
  };

  public async clickUndoOption() {
    const result = await this.snackBarUndo.isDisplayed();

    if (result === true) {
      await this.snackBarUndo.click();
      await browser.sleep(3000);
    }
  };

  public async isCantDeleteUnitDialogDisplayed(): Promise<boolean> {
    return await this.cannotDeleteUnitDialog.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getCantDeleteUnitDialogTitle(): Promise<string> {
    return await this.cannotDeleteUnitDialogTitle.getText();
  };

  public async getCantDeleteUnitDialogDescription(): Promise<string> {
    return await this.cannotDeleteUnitDialogDescription.getText();
  };

  public async clickOkButtonOnCantDeleteUnitDialog() {

    try {

      const result = await this.cannotDeleteUnitDialog.isDisplayed();

      if (result === true) {
        await this.cannotDeleteUnitDialogOkButton.click();
      }

    } catch (error) {

    }
  };

  public async addNewUnitOnlyWhenAddButtonIsEnabled() {
    const result = await this.isAddButtonEnabled();
    if (result === true) {
      await this.addNewUnit();
    };
  };

  public async deleteAllUserDefinedUnits() {
    await this.getUnitRowsCount();

    if (UnitsTableGlobals.unitRowsCount > 72) {
      for (let i = UnitsTableGlobals.unitRowsCount; i > 72; i--) {
        await this.clickMoreDeleteButton(i - 1);
        await waitForTextToBePresentInElement(this.snackBar, jsonUnitsTableData.snackbarText.deleteUnit);
        await browser.sleep(5000);
      };
    }
  };
}