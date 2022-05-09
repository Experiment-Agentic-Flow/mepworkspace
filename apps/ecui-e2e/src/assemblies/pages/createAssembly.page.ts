import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilVisibilityOf
} from '../../common/utils/browser-wait-helper.util';
import { generateRandomDecimalValue, generateUniqueName } from '../../common/utils/name-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { SortTableUtil } from '../../common/utils/sort-table-helper.util';
import { CommonGlobals } from '../../globals/common-global';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { AssembliesPage } from './assemblies.page';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';
import { CostLibrariesServiceUtil } from '../../serviceHelper/cost-libraries-service-helper.util';
import { SystemFormulaGlobals } from '../../globals/formula-global';

const itemsPage = new ItemsPage();
const sortTableUtil = new SortTableUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToCLUtil = new NavigateToCLUtil();
const assembliesPage = new AssembliesPage();
const estimateCreationPage = new EstimateCreationPage();
const costLibrariesServiceUtil = new CostLibrariesServiceUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

export class CreateAssemblyPage {
  static timeout = 60000;

  createAssemblyTitle = element(by.css("div[id='bcrumb1'][class='col crumb-title pl-1']"));
  assemblyName = element(by.id('assemblyName'));
  assemblyNameBar = element(by.id('assemblyNameBar'));
  addMemberButton = element(by.css("button[id='bsdropdownButton'][title='Add Member']"));
  addMemberDropDownListItem = element(by.id('bsdropdown-noroute-item-Item'));
  addVariableButton = element(by.id('add-buttonButton'));
  assemblyCheckBoxes = element.all(by.css("div[class='col-auto pt-2']"));
  addVariableDropDown = element.all(by.id('bsdropdownList')).last();
  variableRows = element.all(by.css("tbody[id='assemblyVariableTable'] tr"));
  dimensionalOptionAddVariableDD = element(by.id('bsdropdown-noroute-item-Dimensional'));
  editFormulaVariableGeneralTab = element(by.id('variable-tab1'));
  variableNameInputField = element(by.id('variableName'));
  variableNameInputBar = element(by.id('variableNameBar'));
  variableNameError = element(by.id('variableNameError'));
  noteFieldEditFormulaVariablePane = element(
    by.css("textarea[id='exampleFormControlTextarea1'][placeholder='Write a note...']")
  );
  toggleCardCheckboxes = element.all(by.css("div[id*='checkbox-input-'] span"));
  assemblyMembersCheckbox = element(by.css("div[id='checkbox-input-assemblyMember'] span[class='checkmark']"));
  variablesCheckbox = element(by.css("div[id='checkbox-input-variable'] span[class='checkmark']"));
  wbsCheckbox = element(by.css("div[id='checkbox-input-workBreakdowns'] span[class='checkmark']"));
  assemblyFormulaCheckbox = element(by.css("div[id='checkbox-input-formula'] span[class='checkmark']"));
  emptyStateRightPanel = element.all(by.className('noAssemblies-text'));
  emptyStateWBSPanel = element.all(by.className('nocost-text'));
  assemblyCode = element(by.id('assemblyCode'));
  assemblyCodeBar = element(by.id('assemblyCodeBar'));
  assemblyMemo = element(by.id('exampleFormControlTextarea1'));
  imageBrowseOption = element(by.className('d-flex justify-content-center click-to-add-image cursor-pointer'));
  imageRemoveOption = element(by.className('d-flex justify-content-center pb-2 browse cursor-pointer'));
  imageText = element(by.className('filename useEllipses'));
  assemblyMemberRows = element.all(by.css("tbody[id='assemblyMemberTable'] tr"));
  editItemMemberGeneralTab = element(by.id('assemblyMember-tab1'));
  editItemMemberTabItemInput = element(by.css("input[id='item']"));
  editItemMemberTabItemDescriptionInputField = element(by.id('itemDescription'));
  assemblyCardNames = element.all(by.id('section-title'));
  editItemMemberFormulaTab = element(by.id('assemblyMember-tab2'));
  formulaDefinitionTextInput = element(
    by.css("textarea[id='formulaFieldControlTextarea'][placeholder='Formula Definition goes here...']")
  );
  memberItemRowFormulaUnitColumn = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[7]//div"));
  memberItemRowFormulaColumns = element.all(by.css("span i[class*='ticons ticons-']"));
  memberItemRowFormulaColumnsError = element.all(by.css("span i[class*='ticons ticons-error']"));
  unitSettingsTab = element(by.id('variable-tab2'));
  variableNameColumnHeader = element.all(by.id('column-header-Name')).last();
  variableUnitColumnHeader = element.all(by.id('column-header-Unit')).last();
  minColumnHeader = element(by.id('column-header-Min'));
  maxColumnHeader = element(by.id('column-header-Max'));
  initColumnHeader = element(by.id('column-header-Init'));
  variableName = element.all(by.xpath("//tbody[@id='assemblyVariableTable']//tr//td[3]//div"));
  variableUnit = element.all(by.xpath("//tbody[@id='assemblyVariableTable']//tr//td[4]//div"));
  variableMin = element.all(by.xpath("//tbody[@id='assemblyVariableTable']//tr//td[6]//div"));
  variableMax = element.all(by.xpath("//tbody[@id='assemblyVariableTable']//tr//td[7]//div"));
  variableInit = element.all(by.xpath("//tbody[@id='assemblyVariableTable']//tr//td[5]//div"));
  variableUnitField = element(by.id('units-comboInput'));
  variableInitField = element(by.id('initialValue'));
  variableInitFieldBar = element(by.id('initialValueBar'));
  variableInitFieldError = element(by.id('initialValueError'));
  variableMinField = element(by.id('minimum'));
  variableMinFieldBar = element(by.id('minimumBar'));
  variableMinFieldError = element(by.id('minimumError'));
  variableMaxField = element(by.id('maximum'));
  variableMaxFieldBar = element(by.id('maximumBar'));
  variableMaxFieldError = element(by.id('maximumError'));
  memberNameColumnHeader = element.all(by.id('column-header-Name')).first();
  typeColumnHeader = element(by.id('column-header-Type'));
  memberCodeColumnHeader = element(by.id('column-header-Item Code'));
  memberFormulaUnitColumnHeader = element(by.id('column-header-Formula Unit'));
  memberFormulaColumnHeader = element(by.id('column-header-Formula'));
  memberType = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[3]//div"));
  memberCode = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[4]//div"));
  memberName = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[5]//div"));
  memberFormula = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[6]//div"));
  memberFormulaUnit = element.all(by.xpath("//tbody[@id='assemblyMemberTable']//tr//td[7]//div"));
  memberMoreButton = element.all(by.id('table-more-menuassemblyMemberButton'));
  memberDeleteOption = element.all(by.id('bsdropdown-noroute-item-Delete'));
  memberDeleteConfModal = element(by.id('dialog-assemblyMemberDeleteConfirmModal'));
  cantDeleteMemberModalTitle = element(by.id('title-assemblyMemberDeleteConfirmModal'));
  cantDeleteMemberModalDescription = element(by.id('paragraphs-assemblyMemberDeleteConfirmModal'));
  memberRows = element.all(by.css("tr[class='cdk-drag']"));
  itemDescriptionInputField = element(by.id('itemDescription'));
  itemDescriptionInputBar = element(by.id('itemDescriptionBar'));
  itemDescriptionError = element(by.id('itemDescriptionError'));
  variableMoreButton = element.all(by.css("span[id='table-more-menuassemblyVariableSvg']"));
  variableMoreMenu = element.all(by.id('table-more-menuassemblyVariableList'));
  variableMoreDelete = element.all(by.id('bsdropdown-noroute-item-Delete'));
  variableDeleteConfirmationModal = element(by.id('dialog-assemblyVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalTitle = element(by.id('title-assemblyVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalDesc = element(by.css("div[id='paragraphs-assemblyVariableDeleteConfirmModal'] div"));
  variableTypeDeleteToConfirm = element(by.id('label-assemblyVariableDeleteConfirmModal'));
  variableDeleteConfirmationModalCancel = element(by.id('cancel-assemblyVariableDeleteConfirmModalButton'));
  formulaErrorFieldControl = element(
    by.css("textarea[id='errorFieldControlTextarea'][class='form-control text-area-error ng-untouched ng-pristine']")
  );
  variableUnitListItems = element.all(by.css("ul[id='units-comboDropDown'] li"));
  assemblyFormulaUnitInput = element(by.css("input[id*='@formulaformula-comboInput']"));
  assemblyFormulaUnitListItems = element.all(by.css("ul[id*='@formulaformula-comboDropDown'] li"));
  unitDropDownEditMemberFormula = element(by.css("input[id*='editMemberformula-comboInput']"));
  assemblyFormulaMemberUnitsComboboxListItems = element.all(by.css("li[id*='@editMemberformula-comboSuggestion']"));
  formulaDefintionErrorHintText = element(by.css("span[class='errorDetails']"));

  public async clickCLNameBreadCrumb() {
    await itemsPage.bcrumbCLName.click();
    await browserWaitUntilElementIsClickable(itemsPage.addButton, CreateAssemblyPage.timeout);
  }

  public async clickAddMemberButton() {
    await this.addMemberButton.click();
  }

  public async clickAssemblyFormulaCheckBox() {
    await this.assemblyFormulaCheckbox.click();
  }

  public async selectDeselectAllAssemblyCheckBox() {
    await this.assemblyCheckBoxes.each(async box => {
      await box.click();
    });
  }

  public async selectItemFromAddMemberDropDown() {
    await this.addMemberDropDownListItem.click();
  }

  public async isOptionToAddItemDisplayed(): Promise<boolean> {
    const result = await this.addMemberDropDownListItem.getText();
    if (result === jsonAssemblyData.addMemberDropdownListItems[0]) {
      return true;
    } else {
      return false;
    }
  }

  public async isAssemblyMemberRowDisplayed(index: number): Promise<boolean> {
    return await this.assemblyMemberRows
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

  public async isMemberRowHighlighted(index: number): Promise<boolean> {
    const result = await this.assemblyMemberRows.get(index).getCssValue('background-color');
    if (result === jsonAssemblyData.colorCodeRgb.itemRowHighlighted) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.itemRowHighlighted) {
      return true;
    } else {
      return false;
    }
  }

  public async isEditMemberGeneralTabHighlighted(): Promise<boolean> {
    const result = await this.editItemMemberGeneralTab.getCssValue('border-bottom');
    if (result === jsonAssemblyData.colorCodeRgb.selectedMenuIconBorder) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedMenuIconBorder) {
      return true;
    } else {
      return false;
    }
  }

  public async isEditFormulaVariableGeneralTabHighlighted(): Promise<boolean> {
    const result = await this.editFormulaVariableGeneralTab.getCssValue('border-bottom');
    if (result === jsonAssemblyData.colorCodeRgb.selectedMenuIconBorder) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedMenuIconBorder) {
      return true;
    } else {
      return false;
    }
  }

  public async getItemInputFieldTextFromEditItemMemberGeneralTab(): Promise<string> {
    return await this.editItemMemberTabItemInput.getAttribute('title');
  }

  public async getItemDescriptionTextFromEditItemMemberTab(): Promise<string> {
    return await this.editItemMemberTabItemDescriptionInputField.getAttribute('title');
  }

  public async isItemDescriptionFieldInEditItemMemberTabDisabled(): Promise<boolean> {
    return await this.editItemMemberTabItemDescriptionInputField.isEnabled();
  }

  public async isRightPaneEmpty(): Promise<boolean> {
    return await this.emptyStateRightPanel
      .get(0)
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

  public async getWatermarkTextFromRightPaneWhenItIsEmpty(): Promise<string> {
    return await this.emptyStateRightPanel.get(0).getText();
  }

  public async getWatermarkTextWhenThereAreNoWBSesSelected(): Promise<string> {
    return await itemsPage.costFieldPlaceholder.get(0).getText();
  }

  public async getCreateEditAssemblyTitle(): Promise<string> {
    return await this.createAssemblyTitle.getText();
  }

  public async getAssemblyCardHeaderTitle(): Promise<string[]> {
    const arr = [];
    await this.assemblyCardNames.each(async column => {
      const text = await column.getText();
      arr.push(text);
    });
    return arr;
  }

  public async getMemberDetailsFromMemberRowsByIndex(indexNumber: number): Promise<string[]> {
    const arr = [];
    const memberColumnsInARow = element
      .all(by.css('tbody[id="assemblyMemberTable"] tr'))
      .get(indexNumber)
      .all(by.css('td div'));
    await memberColumnsInARow.each(async column => {
      const text = await column.getText();
      arr.push(text);
    });
    return arr;
  }

  public async isAssemblyNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.assemblyNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isAssemblyMemberCheckboxSelected(): Promise<boolean> {
    const result = await this.assemblyMembersCheckbox.getCssValue('background-color');

    if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isVariableCheckboxSelected(): Promise<boolean> {
    const result = await this.variablesCheckbox.getCssValue('background-color');

    if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isWBSCheckboxSelected(): Promise<boolean> {
    const result = await this.wbsCheckbox.getCssValue('background-color');

    if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
      return true;
    } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isAssemblyFormulaCheckBoxSelected(): Promise<boolean> {
    const result = await this.assemblyFormulaCheckbox.getCssValue('background-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isAddMemberButtonEnabled(): Promise<boolean> {
    return await this.addMemberButton.isEnabled();
  }

  public async isAddVariableButtonEnabled(): Promise<boolean> {
    return await this.addVariableButton.isEnabled();
  }

  public async getAssemblyName(): Promise<string> {
    return (AssemblyGlobals.assemblyName = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.assemblyName.getWebElement()
    ));
  }

  public async clickAssemblyNameTextInput() {
    await this.assemblyName.click();
  }

  public async clearTheAssemblyName() {
    await this.clickAssemblyNameTextInput();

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

  public async enterAssemblyName(assemblyName: string = generateUniqueName(4)) {
    await this.assemblyName.sendKeys(assemblyName);
  }

  public async editAssemblyName(assemblyName: string = generateUniqueName(4)) {
    await this.clearTheAssemblyName();
    await this.enterAssemblyName(assemblyName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await this.getAssemblyName();
  }

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.assemblyNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.assemblyNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clickAssemblyCodeTextInput() {
    await this.assemblyCode.click();
  }

  public async clearTheAssemblyCode() {
    await this.clickAssemblyCodeTextInput();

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

  public async enterAssemblyCode(assemblyCode: string = generateUniqueName(4)) {
    await this.assemblyCode.sendKeys(assemblyCode);
  }

  public async isCodeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.assemblyCodeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterAssemblyMemo(newName: string = generateUniqueName(4)) {
    await this.assemblyMemo.sendKeys(newName);
  }

  public async getAssemblyMemo(): Promise<string> {
    return (AssemblyGlobals.assemblyMemo = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.assemblyMemo.getWebElement()
    ));
  }

  public async getBrowseOptionText(): Promise<string> {
    return await this.imageBrowseOption.getText();
  }

  public async getRemoveOptionText(): Promise<string> {
    return await this.imageRemoveOption.getText();
  }

  public async getUploadedImageName(): Promise<string> {
    return await this.imageText.getText();
  }

  public async clickBrowseRemoveOption() {
    await this.imageRemoveOption.click();
  }

  public async clickAddVariableButton() {
    await this.addVariableButton.click();
  }

  // public async selectDimensionalOption() {
  //   await this.dimensionalOptionAddVariableDD.click();
  // }

  public async isOptionToAddDimensionalVariableDisplayed(): Promise<boolean> {
    const result = await this.dimensionalOptionAddVariableDD.getText();
    if (result === jsonAssemblyData.addVariableDropdownListItems[0]) {
      return true;
    } else {
      return false;
    }
  }

  public async isAddVariableDropDownDisplayed(): Promise<boolean> {
    return await this.addVariableDropDown.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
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

  public async getVariableNameInputFieldText(): Promise<string> {
    return (AssemblyGlobals.variableName = await this.variableNameInputField.getAttribute('title'));
  }

  public async getNoteInputFieldText(): Promise<string> {
    return await this.noteFieldEditFormulaVariablePane.getAttribute('title');
  }

  public async isVariableNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.variableNameInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isVariableNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.variableNameInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isVariableNameFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.variableNameInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getVariableDetailsFromVariableRowByIndex(indexNumber: number): Promise<string[]> {
    const arr = [];
    const dimensionalColumnsInARow = element
      .all(by.css('tbody[id="assemblyVariableTable"] tr'))
      .get(indexNumber)
      .all(by.css('td[data-placement="top"]'));
    await dimensionalColumnsInARow.each(async column => {
      const text = await column.getText();
      arr.push(text);
    });
    return arr;
  }

  public async clickUnitSettingsTab() {
    await this.unitSettingsTab.click();
  }

  public async clickVariableNameColumnHeader() {
    await this.variableNameColumnHeader.click();
  }

  public async clickVariableUnitColumnHeader() {
    await this.variableUnitColumnHeader.click();
  }

  public async clickMinColumnHeader() {
    await this.minColumnHeader.click();
  }

  public async clickMaxColumnHeader() {
    await this.maxColumnHeader.click();
  }

  public async clickInitColumnHeader() {
    await this.initColumnHeader.click();
  }

  public async sortTheVariableListBasedOnVariableName(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.variableName, sortOrder);
  }

  public async sortTheVariableListBasedOnVariableUnit(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.variableUnit, sortOrder);
  }

  public async sortTheVariableListBasedOnMin(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.variableMin, sortOrder);
  }

  public async sortTheVariableListBasedOnMax(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.variableMax, sortOrder);
  }

  public async sortTheVariableListBasedOnInit(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.variableInit, sortOrder);
  }

  public async clickItemInputFieldGeneralTabEditMemberPane() {
    await this.editItemMemberTabItemInput.click();
    const result = await addEstimateItemDialogPage.isMiddlePaneBlank();
    if (result === true) {
      try {
        await browserWaitUntilVisibilityOf(CommonGlobals.busySpinner, CreateAssemblyPage.timeout);
      } catch (error) {
        await addEstimateItemDialogPage.clickCancelButton();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
        await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
        await assembliesPage.clickAssembliesRadioButton();
        await assembliesPage.navigateToNewlyCreatedAssembly();
        await this.selectMemberRowByIndex(0);
        await this.editItemMemberTabItemInput.click();
      }
    }
  }

  public async selectMemberRowByIndex(indexNumber: number) {
    await this.assemblyMemberRows.get(indexNumber).click();
  }

  public async enterSearchTermIntoFormulaUnitEditItemMemberPane(text: string = generateUniqueName(4)) {
    await estimateCreationPage.unitsComboBox.sendKeys(text);
  }

  public async enterFormulaDefinition(text: string = generateUniqueName(3, 'numeric')) {
    await this.formulaDefinitionTextInput.sendKeys(text);
  }

  public async clickEditItemMemberFormulaTab() {
    await this.editItemMemberFormulaTab.click();
  }

  public async clickEditItemMemberGeneralTab() {
    await this.editItemMemberGeneralTab.click();
  }

  public async clickFormulaDefinitionTextInput() {
    await this.formulaDefinitionTextInput.click();
  }

  public async clearFormulaDefinition() {
    await this.clickFormulaDefinitionTextInput();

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

  public async editFormulaDefinition(
    formula: string = generateUniqueName(3, 'numeric'),
    isMemberFormulaDefinition: boolean
  ) {
    await this.clearFormulaDefinition();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(formula);
    await this.getFormulaDefinition(isMemberFormulaDefinition);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  }

  public async getFormulaUnitFromMemberItemRowByIndex(index: number): Promise<string> {
    return await this.memberItemRowFormulaUnitColumn.get(index).getText();
  }

  public async getFormulaStatusFromMemberItemRowByIndex(index: number): Promise<string> {
    return await this.memberItemRowFormulaColumns.get(index).getAttribute('class');
  }

  public async getFormulaDefinition(isMemberFormulaDefinition: boolean): Promise<string> {
    const formula: string = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.formulaDefinitionTextInput.getWebElement()
    );
    if (isMemberFormulaDefinition === true) {
      return (AssemblyGlobals.memberFormula = formula);
    } else {
      return (AssemblyGlobals.headerFormula = formula);
    }
  }

  public async clickVariableNameField() {
    await this.variableNameInputField.click();
  }

  public async enterVariableName(text: string = generateUniqueName(3)) {
    await this.variableNameInputField.sendKeys(text);
  }

  public async editVariableName(text: string = generateUniqueName(3)) {
    await this.clearVariableNameInputField();
    await this.enterVariableName(text);
    await this.getVariableNameInputFieldText();
  }

  public async clearVariableNameInputField() {
    await this.clickVariableNameField();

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

  public async getVariableNameErrorString(): Promise<string> {
    return await this.variableNameError.getText();
  }

  public async clickEditFormulaVariableGeneralTab() {
    await this.editFormulaVariableGeneralTab.click();
  }

  public async clickVariableRowByIndex(index: number) {
    await this.variableRows.get(index).click();
  }

  public async clickAssemblyMemberCheckBox() {
    await this.assemblyMembersCheckbox.click();
  }

  public async clickWBSCheckBox() {
    await this.wbsCheckbox.click();
  }

  public async enterVariableNote(text: string = generateUniqueName(3)) {
    await this.noteFieldEditFormulaVariablePane.sendKeys(text);
  }

  public async getVariableUnit(): Promise<string> {
    return await this.variableUnitField.getAttribute('title');
  }

  public async enterVariableUnitSearchTerm(text: string = generateUniqueName(6)) {
    await estimateCreationPage.clickUnitsCombobox();
    await this.variableUnitField.sendKeys(text);
  }

  public async getInitialValue(): Promise<string> {
    return await this.variableInitField.getAttribute('title');
  }

  public async clickVariableInitField() {
    await this.variableInitField.click();
  }

  public async clearInitialValue() {
    await this.clickVariableInitField();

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

  public async enterInitialValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.variableInitField.sendKeys(text);
  }

  public async editInitialValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.clearInitialValue();
    await this.enterInitialValue(text);
  }

  public async isInitFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.variableInitFieldBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getInitFieldErrorString(): Promise<string> {
    return await this.variableInitFieldError.getText();
  }

  public async getMinimumValue(): Promise<string> {
    return await this.variableMinField.getAttribute('title');
  }

  public async clickVariableMinField() {
    await this.variableMinField.click();
  }

  public async clearMinValue() {
    await this.clickVariableMinField();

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

  public async enterMinValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.variableMinField.sendKeys(text);
  }

  public async editMinValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.clearMinValue();
    await this.enterMinValue(text);
  }

  public async isMinFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.variableMinFieldBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getMinFieldErrorString(): Promise<string> {
    return await this.variableMinFieldError.getText();
  }

  public async getMaxValue(): Promise<string> {
    return await this.variableMaxField.getAttribute('title');
  }

  public async clickVariableMaxField() {
    await this.variableMaxField.click();
  }

  public async clearMaxValue() {
    await this.clickVariableMaxField();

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

  public async enterMaxValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.variableMaxField.sendKeys(text);
  }

  public async editMaxValue(text: string = generateUniqueName(1, 'numeric')) {
    await this.clearMaxValue();
    await this.enterMaxValue(text);
  }

  public async isMaxFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.variableMaxFieldBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getMaxFieldErrorString(): Promise<string> {
    return await this.variableMaxFieldError.getText();
  }

  public async clickTypeColumnHeaderMembersCard() {
    await this.typeColumnHeader.click();
  }

  public async clickItemCodeColumnHeaderMembersCard() {
    await this.memberCodeColumnHeader.click();
  }

  public async clickMemberNameColumnHeader() {
    await this.memberNameColumnHeader.click();
  }

  public async clickMemberFormulaColumnHeader() {
    await this.memberFormulaColumnHeader.click();
  }

  public async clickMemberFormulaUnitColumnHeader() {
    await this.memberFormulaUnitColumnHeader.click();
  }

  public async sortTheMemberListBasedOnMemberType(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.memberType, sortOrder);
  }

  public async sortTheMemberListBasedOnItemCode(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.memberCode, sortOrder);
  }

  public async sortTheMemberListBasedOnName(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.memberName, sortOrder);
  }

  public async sortTheMemberListBasedOnFormula(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.memberFormula, sortOrder);
  }

  public async sortTheMemberListBasedOnFormulaUnit(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.memberFormulaUnit, sortOrder);
  }

  public async clickMemberMoreButtonByIndex(index: number) {
    await this.memberMoreButton.get(index).click();
  }

  public async clickMemberDeleteOptionByIndex(index: number) {
    await this.memberDeleteOption.get(index).click();
  }

  public async isMemberDeleteOptionDisplayed(): Promise<boolean> {
    return await this.memberDeleteOption.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isMemberDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.memberDeleteConfModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getMemberDeleteConfirmationModalTitle(): Promise<string> {
    return await this.cantDeleteMemberModalTitle.getText();
  }

  public async getMemberConfirmDeleteModalDescription(): Promise<string> {
    return await this.cantDeleteMemberModalDescription.getText();
  }

  public async getMemberItemsRowCount(): Promise<number> {
    return await this.memberRows.count();
  }

  public async clickItemDescriptionFieldEditItemMemberPane() {
    await this.itemDescriptionInputField.click();
  }

  public async enterItemDescription(text: string = generateUniqueName(3)) {
    await this.itemDescriptionInputField.sendKeys(text);
  }

  public async editItemDescription(text: string = generateUniqueName(3)) {
    await this.clearItemDescriptionInputField();
    await this.enterItemDescription(text);
    await this.getItemDescriptionInputFieldText();
  }

  public async clearItemDescriptionInputField() {
    await this.clickItemDescriptionFieldEditItemMemberPane();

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

  public async getItemDescriptionInputFieldText(): Promise<string> {
    return (AssemblyGlobals.itemDescription = await this.itemDescriptionInputField.getAttribute('title'));
  }

  public async getItemDescriptionErrorString(): Promise<string> {
    return await this.itemDescriptionError.getText();
  }

  public async isItemDescriptioFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.itemDescriptionInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemDescriptioFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.itemDescriptionInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getMemberDetailsFromMemberRowByIndex(indexNumber: number): Promise<string[]> {
    const arr = [];
    const itemColumnsInARow = element
      .all(by.css('tbody[id="assemblyMemberTable"] tr'))
      .get(indexNumber)
      .all(by.css('td[data-placement="top"]'));
    await itemColumnsInARow.each(async column => {
      const text = await column.getText();
      arr.push(text);
    });
    return arr;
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

  public async clickVariableMoreButtonDeleteOption(indexNumber: number) {
    await this.variableMoreDelete.get(indexNumber).click();
  }

  public async getVariableRowCount() {
    return await this.variableRows.count();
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
    // browser.sleep(3000);
    return await this.variableDeleteConfirmationModalDesc.getText();
  }

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.variableTypeDeleteToConfirm.getText();
  }

  public async clickVariablesCheckBox() {
    await this.variablesCheckbox.click();
  }

  public async clickVariableDeleteConfirmationModalCancelButton() {
    await this.variableDeleteConfirmationModalCancel.click();
  }

  public async isFormulaErrorFieldControlDisplayed(): Promise<boolean> {
    await browser.sleep(1000);
    return await this.formulaErrorFieldControl.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getFormulaDefinitionErrorString(): Promise<string> {
    const text = await this.formulaErrorFieldControl.getText();
    return await this.formulaErrorFieldControl.getText();
  }

  public async clickAssemblyFormulaUnitDropDown() {
    await this.assemblyFormulaUnitInput.click();
  }

  public async selectAssemblyFormulaUnit(unitToBeSelected: string) {
    const existingUnit = await this.getAssemblyFormulaUnit();
    if (existingUnit !== unitToBeSelected) {
      await this.clickAssemblyFormulaUnitDropDown();
      if (unitToBeSelected === '') {
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
      } else {
        await this.assemblyFormulaUnitListItems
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

  public async showOnlyAssemblyFormulaCard() {
    for (let i = 0; i < 4; i++) {
      const result = await this.toggleCardCheckboxes.get(i).getCssValue('background-color');
      if (result === jsonAssemblyData.colorCodeRgb.selectedCheckBoxColor) {
        if (i !== 3) {
          await this.toggleCardCheckboxes.get(i).click();
        }
      } else if (result === jsonAssemblyData.colorCodeRgba.selectedCheckBoxColor) {
        if (i !== 3) {
          await this.toggleCardCheckboxes.get(i).click();
        }
      } else {
        if (i === 3) {
          await this.toggleCardCheckboxes.get(i).click();
        } else {
          continue;
        }
      }
    }
  }

  public async getListOfVariables(): Promise<string[]> {
    const arr = [];
    await this.variableName.each(async item => {
      const name = await item.getText();
      arr.push(name);
    });
    return arr;
  }

  public async getMemberFormulaUnitFromMemberRow(index: number): Promise<string> {
    return await this.memberFormulaUnit.get(index).getAttribute('title');
  }

  public async getMemberFormulaUnitFromEditItemMemberPane(): Promise<string> {
    return (AssemblyGlobals.memberFormulaUnit = await this.unitDropDownEditMemberFormula.getAttribute('title'));
  }

  public async getAssemblyDetailsFromService(libraryName: string, assemblyName: string): Promise<{}> {
    await costLibrariesServiceUtil.getAssembly(libraryName, assemblyName);
    const assemblyHeaderPropertiesToBeDeleted = [
      'id',
      'libraryId',
      'isDeleted',
      'formulaMetaData',
      'imageId',
      'workBreakDownIds'
    ];
    const variablePropertiesToBeDeleted = ['id', 'variableType', 'rounding', 'choices'];
    const memberPropertiesToBeDeleted = ['id', 'order', 'memberType', 'formulaMetaData', 'lookupVariables', 'items'];

    assemblyHeaderPropertiesToBeDeleted.forEach(prop => {
      delete AssemblyGlobals.assembly[prop];
    });

    variablePropertiesToBeDeleted.forEach(prop => {
      delete AssemblyGlobals.assembly['variables'][0][prop];
    });

    memberPropertiesToBeDeleted.forEach(prop => {
      delete AssemblyGlobals.assembly['members'][0][prop];
    });
    return AssemblyGlobals.assembly;
  }

  public async isFormulaDefintionErrorHintDisplayed(): Promise<boolean> {
    return await this.formulaDefintionErrorHintText.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickMemberFormulaUnitDropDown() {
    await this.unitDropDownEditMemberFormula.click();
  }

  public async selectMemberFormulaUnit(unitToBeSelected: string) {
    await this.clickMemberFormulaUnitDropDown();
    if (unitToBeSelected === '') {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    } else {
      await this.assemblyFormulaMemberUnitsComboboxListItems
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
    await this.getMemberFormulaUnitFromEditItemMemberPane();
  }

  public async selectAMemberRowAndChangeItsFormulaUnit(memberRowIndex: number, unit: string) {
    await this.selectMemberRowByIndex(memberRowIndex);
    await this.clickEditItemMemberFormulaTab();
    await this.selectMemberFormulaUnit(unit);
  }

  public async selectAVariableRowAndChangeItsUnit(index: number, unit: string) {
    await this.clickVariableRowByIndex(index);
    await this.clickUnitSettingsTab();
    const existingUnit = await this.getVariableUnit();
    if (existingUnit !== unit) {
      await estimateCreationPage.clickUnitsCombobox();
      if (unit === '') {
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
      } else {
        await estimateCreationPage.assignAnUnit(unit);
      }
    }
  }

  public async getAssemblyFormulaUnit(): Promise<string> {
    return (AssemblyGlobals.assemblyHeaderFormulaUnit = await this.assemblyFormulaUnitInput.getAttribute('title'));
  }

  public async isFormulaUnitConversionWorkingAsExpected(
    var1Name: string,
    var2Name: string,
    isMemberFormulaDefinition: boolean
  ): Promise<boolean> {
    const results: boolean[] = [];
    const arr = jsonAssemblyData.unitConversionTestData;
    for (const obj of arr) {
      await this.selectAVariableRowAndChangeItsUnit(0, obj.variable1Unit);
      await this.selectAVariableRowAndChangeItsUnit(1, obj.variable2Unit);
      if (isMemberFormulaDefinition === true) {
        await this.selectAMemberRowAndChangeItsFormulaUnit(0, obj.formulaUnit);
      } else {
        await this.selectAssemblyFormulaUnit(obj.formulaUnit);
      }
      const formula = var1Name + obj.operator + var2Name;
      await this.editFormulaDefinition(formula, true);
      await browser.sleep(1000);
      let result = await this.isFormulaDefintionErrorHintDisplayed();
      result = !result;
      if (result === false) {
        await this.clearFormulaDefinition();
      }
      results.push(obj.testResult === result);
    }
    return results.every(result => result === true);
  }
}
