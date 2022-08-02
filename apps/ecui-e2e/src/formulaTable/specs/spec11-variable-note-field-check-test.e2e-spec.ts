import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const addVariablesUtil = new AddVariablesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Variable note field check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariablesUtil.addMultipleVariables(2);
    await createFormulaPage.clickVariableRowByIndex(0);
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Note field should be a free text field', async () => {
    await createAssemblyPage.enterVariableNote(jsonCommon.textInput.freeText);
    await createFormulaPage.clickVariableRowByIndex(1);
    await createFormulaPage.clickVariableRowByIndex(0);
    expect(createAssemblyPage.getNoteInputFieldText()).toBe(jsonCommon.textInput.freeText);
  });
});
