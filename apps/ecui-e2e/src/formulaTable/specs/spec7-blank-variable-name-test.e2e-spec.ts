import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { FormulasPage } from '../pages/formulas.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const addVariablesUtil = new AddVariablesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();

const jsonCommon = require('../../common/testData/data.json');

let variableName: string;

describe('Blank variable name check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariablesUtil.addMultipleVariables(2);
    await createFormulaPage.clickVariableRowByIndex(0);
    variableName = await createAssemblyPage.getVariableNameInputFieldText();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should not be allowed to tab out from the variable name field by leaving it blank', async () => {
    await createAssemblyPage.clearVariableNameInputField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the required field error message displayed under variable name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createAssemblyPage.getVariableNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test03 - Switching between different tabs in the Edit Formula Variable panel should retain the error in the variable name field', async () => {
    await createAssemblyPage.clickUnitSettingsTab();
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Edit Formula Variable pane should always retain the previous valid entries upon switching between different variables in the variables card', async () => {
    await createFormulaPage.clickVariableRowByIndex(1);
    await createFormulaPage.clickVariableRowByIndex(0);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(variableName);
  });
});
