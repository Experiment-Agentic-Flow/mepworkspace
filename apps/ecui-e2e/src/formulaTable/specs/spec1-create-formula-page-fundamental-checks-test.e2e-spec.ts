import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const createFormulaPage = new CreateFormulaPage();
const formulasPage = new FormulasPage();

const jsonAssemblyData = require('../../assemblies/testData/data.json');
const jsonCreateSystemFormulaData = require('../testData/data.json');
const jsonFormulasTableData = require('../testData/formulas-tables-data.json');

describe('Create Formula Page fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The initial cursor focus should be on the "Name of the Formula" field', async () => {
    expect(await createFormulaPage.isFormulaNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Formula name field should contain an auto generated formula name by default', async () => {
    expect(await createFormulaPage.getFormulaNameInputFieldText()).toContain(jsonCreateSystemFormulaData.defaultFormulaName);
  });

  it('Test04 - Formula checkbox should be in the selected state by default', async () => {
    expect(await createFormulaPage.isFormulaCheckboxSelected()).toBe(true);
  });

  it('Test05 - Variable checkbox should be in the selected state by default', async () => {
    expect(await createFormulaPage.isVariableCheckboxSelected()).toBe(true);
  });

  it('Test06 - Add Variable button should be in the enabled state by default when the formula name is defined', async () => {
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(true);
  });

  it('Test07 - By default, variable card should be empty with the watermark text', async () => {
    expect(await createFormulaPage.getWatermarkTextFromVariableCardWhenItIsEmpty()).toBe(
      jsonCreateSystemFormulaData.variableCardWatermarkTextWhenItIsEmpty
    );
  });

  it('Test08 - By default, the right panel has to be empty with the watermark text', async () => {
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(
      jsonAssemblyData.watermarkTextEmptyRightPane
    );
  });

  it('Test09 - Clicking on the formula table breadcrumb should take the user to the formula landing page', async () => {
    await createFormulaPage.clickFormulaBreadCrumb();
    expect(await formulasPage.getFormulasPageTitle()).toBe(jsonFormulasTableData.formulasPageTitle);
  });
});
