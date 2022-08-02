import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const addVariableUtil = new AddVariablesUtil();

describe('Formula Unit Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await createFormulaPage.editFormulaName(generateUniqueName(4));
    await addVariableUtil.addVariable('cm');
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - In the Assembly Formula unit drop down, none of the unit should be in the selected state by default', async () => {
    await expect(createFormulaPage.getFormulaUnit()).toBe('');
  });

  it('Test02 - The user should be able to select an unit from the formula unit drop down', async () => {
    await createFormulaPage.selectFormulaUnit('sqft');
    await expect(await createFormulaPage.getFormulaUnit()).toBe('sqft');
  });

  it('Test03 - Incorrect unit error message should be displayed underneath the assembly formula definition only when there is valid assembly formula defined', async () => {
    expect(await createAssemblyPage.isFormulaDefintionErrorHintDisplayed()).toBe(false);
  });

  it('Test04 - Assembly formula definition has to validated every time when the user turn on the Assembly Formula checkbox', async () => {
    await createAssemblyPage.editFormulaDefinition(AssemblyGlobals.variableName, false);
    await createFormulaPage.clickFormulaCheckBox();
    await createFormulaPage.clickFormulaCheckBox();
    expect(await createAssemblyPage.isFormulaDefintionErrorHintDisplayed()).toBe(true);
  });
});
