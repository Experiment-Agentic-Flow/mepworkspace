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

const variableName = generateUniqueName(3);

describe('Variable name field fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariablesUtil.addVariable();
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to edit the variable name in the Edit Formula Variable pane', async () => {
    await createAssemblyPage.editVariableName(variableName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(variableName);
  });

  it('Test02 - Changes made to the variable name field in the Edit Formula Variable panel should update the Name column of the current row in the Variables card', async () => {
    const varDetails: string[] = await createFormulaPage.getVariableDetailsFromVariableRowByIndex(0);
    expect(varDetails[1]).toBe(variableName);
  });
});
