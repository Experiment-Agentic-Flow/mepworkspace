import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { browser, protractor } from 'protractor';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const addVariableUtil = new AddVariablesUtil();
const createFormulaPage = new CreateFormulaPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../../assemblies/testData/data.json');

const updatedVariableName = generateUniqueName(4);

describe('Delete Variable Fundamental Checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariableUtil.addVariable();
    await createAssemblyPage.clickAddVariableButton(); 
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the more button should display the delete option', async () => {
    await createFormulaPage.clickVariableMoreButton(1);
    expect(await createFormulaPage.isVariableMoreMenuDisplayed(1)).toBe(true);
  });

  it('Test02 - If the user tries to delete a variable for which init, min and max values are not yet defined, then the variable should get deleted without the confirmation dialog.', async () => {
    await createAssemblyPage.clickVariableMoreButtonDeleteOption(1);
    expect(await createFormulaPage.getVariableRowCount()).toBe(1);
  });

  it('Test03 - Right pane should show the details of the next variable in the list as soon as the user deletes the current variable', async () => {
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(AssemblyGlobals.variableName);
  });

  it('Test04 - Confirmation dialog should be displayed when the user tries to delete a variable which has min/max/init value defined for it', async () => {
    await createFormulaPage.clickVariableMoreButton(0);
    await createAssemblyPage.clickVariableMoreButtonDeleteOption(0);
    expect(await createFormulaPage.isVariableDeleteConfirmationModalDisplayed()).toBe(true);
  });

  it('Test05 - Verify the title of Confirm Delete Variable modal', async () => {
    expect(await createFormulaPage.getConfirmDeleteVariableModalTitle()).toBe(
      jsonAssemblyData.confirmDeleteVariable.title
    );
  });

  it('Test06 - Verify the description of Confirm Delete Variable modal when the user tries to delete a variable which has min/max/init value defined for it', async () => {
    expect(await createFormulaPage.getConfirmDeleteVariableModalDescription()).toBe(
      jsonAssemblyData.confirmDeleteVariable.description1
    );
  });

  it('Test07 - Right pane should go blank as soon as the user deletes the last available member in the list', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(jsonAssemblyData.watermarkTextEmptyRightPane);
  });
});
