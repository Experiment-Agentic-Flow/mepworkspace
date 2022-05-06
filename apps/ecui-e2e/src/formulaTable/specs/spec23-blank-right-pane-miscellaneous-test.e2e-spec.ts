import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const createFormulaPage = new CreateFormulaPage();
const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const leftNavigationPage = new LeftNavigationPage();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../../assemblies/testData/data.json');

describe('Blank Rigt Pane Miscellaneous Validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariableUtil.addVariable('cm');
    await createFormulaPage.clickFormulaBreadCrumb();
    await formulasPage.navigateToASystemFormulaByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Every time when the user navigates into an assembly, right pane should be empty with watermark text by default', async () => {
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(jsonAssemblyData.watermarkTextEmptyRightPane);
  });

  it('Test02 - When the user is in Formula card, the right pane should be empty', async () => {
    await createFormulaPage.clickVariableRowByIndex(0);
    await createFormulaPage.clickFormulaUnitDropDown();
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(jsonAssemblyData.watermarkTextEmptyRightPane);
  });

  it('Test03 - Blank right pane should be displayed when the user deselects a toggle card in which he is currently in', async () => {
    await createFormulaPage.clickVariableRowByIndex(0);
    await createFormulaPage.clickVariableCheckBox();
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(jsonAssemblyData.watermarkTextEmptyRightPane);
  });
});
