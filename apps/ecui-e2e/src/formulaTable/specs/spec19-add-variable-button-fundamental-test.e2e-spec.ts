import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();

const jsonAssemblyData = require('../../assemblies/testData/data.json');

describe('Add Variable button fundamental tests', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await createFormulaPage.editFormulaName(generateUniqueName(4));
    await createAssemblyPage.clickAddVariableButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the Add Variable button should add a new row in the variables card', async () => {
    expect(await createFormulaPage.isDimensionalRowDisplayed(0)).toBe(true);
  })

  it('Test02 - Newly added variable row should be highlighted with blue background color', async () => {
    expect(await createFormulaPage.isDimensionalRowHighlighted(0)).toBe(true);
  });

  it('Test03 - Verify the default values in the type, name, unit, init, min and max columns of the newly added variable', async () => {
    expect(await createFormulaPage.getVariableDetailsFromVariableRowByIndex(0)).toEqual(jsonAssemblyData.newlyAddedDimensionalRowDefaultValues);
  });

  it('Test04 - General Tab in the Edit Formula Variable pane should be in the selected state by default for the newly added variable', async () => {
    expect(await createAssemblyPage.isEditFormulaVariableGeneralTabHighlighted()).toBe(true);
  });

  it('Test05 - Variable field in Edit Item Member Pane should have the default focus as soon as the user selects Dimensional option from the Add Variable drop down', async () => {
    expect(await browser.driver
      .switchTo()
      .activeElement()
      .getAttribute('id')).toBe(jsonAssemblyData.variableNameFieldId);
  });

  it('Test06 - Variable field in Edit Item Member Pane should be populated with a default variable name', async () => {
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(jsonAssemblyData.defaultVariableName);
  });

  it('Test07 - Note field in Edit Item Member Pane should be blank by default', async () => {
    expect(await createAssemblyPage.getNoteInputFieldText()).toBe('');
  });

});
