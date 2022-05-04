import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const addVariablesUtil = new AddVariablesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();

const jsonAssemblyData = require('../testData/data.json');

describe('Duplicate variable name check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariablesUtil.addMultipleVariables(2);
    await createAssemblyPage.clickVariableRowByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate variable name error message is not displayed until the user tabs out of the variable name field', async () => {
    await createAssemblyPage.editVariableName(AssemblyGlobals.variableName);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the variable name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the duplicate variable name error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createAssemblyPage.getVariableNameErrorString()).toBe(
      jsonAssemblyData.errorString.duplicateVariableName
    );
  });

  it('Test04 - Duplicate variable name error message should disappear once the user rectifies the error', async () => {
    await createAssemblyPage.clickVariableRowByIndex(1);
    await createAssemblyPage.clickVariableRowByIndex(0);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomWhite()).toBe(true);
  });
});
