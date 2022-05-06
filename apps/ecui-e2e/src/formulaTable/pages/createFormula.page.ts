import { element, by, browser, protractor } from 'protractor';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { FormulaServiceUtil } from '../../serviceHelper/formula-service-helper.util';

const createAssemblyPage = new CreateAssemblyPage();
const formulaServiceUtil = new FormulaServiceUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../../assemblies/testData/data.json');

export class CreateFormulaPage {
  static timeout = 60000;

  createFormulaTitle = element(by.css("div[id='title-header-text'] span"));
  formulaNameInputField = element(by.id('formula-name'));
  formulaNameBar = element(by.id('formula-nameBar'));
  formulaNameError = element(by.id('formula-nameError'));
  variableCheckBox = element(by.css("div[id='checkbox-variables'] span[class='checkmark']"));
  formulaCheckBox = element(by.css("div[id='checkbox-formula'] span[class='checkmark']"));
  variableCardWatermarkText = element(by.css("tr[class='empty-table-title']"));
  watermarkTextWhenRightPaneIsEmpty = element(by.css("div[class='empty-state-text']"));
  formulasTableBreadcrumb = element(by.id('bcrumb0'));
  editFormulaVariableGeneralTab = element(by.id('editVariable-tab1'));
  unitSettingsTab = element(by.id('editVariable-tab2'));
  variableRows = element.all(by.css('tbody[id="formulaVariablesTable"] tr'));
  formulaUnitInput = element(by.css("input[id*='formula-comboInput']"));
  formulaCheckbox = element(by.css("div[id='checkbox-formula'] span[class='checkmark']"));
  variableCheckbox = element(by.css("div[id='checkbox-variables'] span[class='checkmark']"));
  formulaUnitListItems = element.all(by.css("ul[id*='formula-comboDropDown'] li"));
  toggleCardCheckboxes = element.all(by.css("custom-checkbox[id*='checkbox']"));
  unitsError = element(by.id("units-comboInputError"));
  variableMoreButton = element.all(by.css("span[id='table-more-menuformulaVariablesSvg']"));
  variableMoreMenu = element.all(by.id('table-more-menuformulaVariablesList'));
  variableMoreDelete = element.all(by.id('bsdropdown-noroute-item-Delete'));
  variableDeleteConfirmationModal = element(by.id('dialog-formulaVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalTitle = element(by.id('title-formulaVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalDesc = element(by.css("div[id='paragraphs-formulaVariableDeleteConfirmModal'] div"));
  variableTypeDeleteToConfirm = element(by.id('label-formulaVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalCancel = element(by.id('cancel-formulaVariableDeleteConfirmModalButton'));

  public async getEditSystemFormulaTitle(): Promise<string> {
    return await this.createFormulaTitle.getText();
  }

  public async getWatermarkTextFromVariableCardWhenItIsEmpty(): Promise<string> {
    return await this.variableCardWatermarkText.getText();
  }

  public async getWatermarkTextFromRightPaneWhenItIsEmpty(): Promise<string> {
    return await this.watermarkTextWhenRightPaneIsEmpty.getText();
  }

  public async getFormulaNameInputFieldText(): Promise<string> {
    return (SystemFormulaGlobals.formulaName = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.formulaNameInputField.getWebElement()
    ));
  }

  public async isFormulaNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.formulaNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isFormulaNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.formulaNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isVariableCheckboxSelected(): Promise<boolean> {
    const result = await this.variableCheckBox.getCssValue('background-color');

    if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isFormulaCheckboxSelected(): Promise<boolean> {
    const result = await this.formulaCheckBox.getCssValue('background-color');

    if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
      return true;
    } else {
      return false;
    }
  }

  public async clickFormulaBreadCrumb() {
    await this.formulasTableBreadcrumb.click();
  }

  public async clickFormulaNameField() {
    await this.formulaNameInputField.click();
  }

  public async enterFormulaName(text: string = generateUniqueName(3)) {
    await this.formulaNameInputField.sendKeys(text);
  }

  public async editFormulaName(text: string = generateUniqueName(3)) {
    await this.clearFormulaNameInputField();
    await this.enterFormulaName(text);
    await this.getFormulaNameInputFieldText();
  }

  public async clearFormulaNameInputField() {
    await this.clickFormulaNameField();

    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async getFormulaNameErrorString(): Promise<string> {
    return await this.formulaNameError.getText();
  }

  public async getVariableDetailsFromVariableRowByIndex(indexNumber: number): Promise<string[]> {
    const arr = [];
    const dimensionalColumnsInARow = element
      .all(by.css('tbody[id="formulaVariablesTable"] tr'))
      .get(indexNumber)
      .all(by.css('td[data-placement="top"]'));
    await dimensionalColumnsInARow.each(async column => {
      const text = await column.getText();
      arr.push(text);
    });
    return arr;
  }

  public async clickVariableRowByIndex(index: number) {
    await this.variableRows.get(index).click();
  }

  public async isDimensionalRowDisplayed(index: number): Promise<boolean> {
    return await this.variableRows
      .get(index)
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

  public async isDimensionalRowHighlighted(index: number): Promise<boolean> {
    const result = await this.variableRows.get(index).getCssValue('background-color');
    if (result === jsonAssemblyData.colorCodeRgb.itemRowHighlighted) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.itemRowHighlighted) {
      return true;
    } else {
      return false;
    }
  }

  public async getFormulaUnit(): Promise<string> {
    return (SystemFormulaGlobals.formulaUnit = await this.formulaUnitInput.getAttribute('title'));
  }

  public async clickFormulaUnitDropDown() {
    await this.formulaUnitInput.click();
  }

  public async clickFormulaCheckBox() {
    await this.formulaCheckbox.click();
  }

  public async clickVariableCheckBox() {
    await this.variableCheckbox.click();
  }

  public async selectFormulaUnit(unitToBeSelected: string) {
    const existingUnit = await this.getFormulaUnit();
    if (existingUnit !== unitToBeSelected) {
      await this.clickFormulaUnitDropDown();
      if (unitToBeSelected === '') {
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
      } else {
        await this.formulaUnitListItems
          .filter(async unit => {
            await browser
              .actions()
              .mouseMove(unit)
              .perform();
            const unitName = await unit.getText();
            return unitName.trim() === unitToBeSelected;
          })
          .click();
      }
    }
  }

  public async selectDeselectAllFormulaCheckBoxes() {
    await this.toggleCardCheckboxes.each(async box => {
      await box.click();
    });
  }

  public async getVariableUnitFieldErrorString(): Promise<string> {
    return await this.unitsError.getText();
  }

  public async clickVariableMoreButton(indexNumber: number) {
    await this.variableMoreButton.get(indexNumber).click();
  }

  public async isVariableMoreMenuDisplayed(index: number): Promise<boolean> {
    return await this.variableMoreMenu
      .get(index)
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

  public async isVariableDeleteConfirmationModalDisplayed(): Promise<boolean> {
    return await this.variableDeleteConfirmationModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getConfirmDeleteVariableModalTitle(): Promise<string> {
    return await this.variableDeleteConfirmationModalTitle.getText();
  }

  public async getConfirmDeleteVariableModalDescription(): Promise<string> {
    return await this.variableDeleteConfirmationModalDesc.getText();
  }

  public async getVariableRowCount() {
    return await this.variableRows.count();
  }

  public async getSystemFormulaDetailsFromService(formulaName: string): Promise<{}> {
    await formulaServiceUtil.getFormula(formulaName);
    const formulaHeaderPropertiesToBeDeleted = [
      'id',
      'isDeleted',
      'formulaMetaData'
    ];
    const variablePropertiesToBeDeleted = ['id', 'variableType', 'rounding', 'choices'];

    formulaHeaderPropertiesToBeDeleted?.forEach(prop => {
      delete SystemFormulaGlobals.systemFormulaObj[prop];
    });

    SystemFormulaGlobals.systemFormulaObj['variables']?.forEach(obj => {
      variablePropertiesToBeDeleted?.forEach(prop => {
        delete obj[prop]
      })
    });
    return SystemFormulaGlobals.systemFormulaObj;
  }

}
