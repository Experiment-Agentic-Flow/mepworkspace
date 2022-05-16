import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createCLItems = new CreateCLItems();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

const updatedVariableName = generateUniqueName(4);

describe('Validate member formula text input field', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1, 'm');
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('cm', generateUniqueName(4));
    await addMemberUtil.openAddToAssemblyDialog();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addMemberUtil.selectItemsFromTheRightPaneAndAddToAssembly();
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    await createAssemblyPage.editFormulaDefinition(AssemblyGlobals.variableName, true);
    await createAssemblyPage.clickVariableRowByIndex(0);
    await createAssemblyPage.editVariableName(updatedVariableName);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - When the user changes the variable name in the Edit Formula Variable panel, it should dynamically update the member formula definition if the variable is in use', async () => {
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    expect(await createAssemblyPage.getFormulaDefinition(true)).toBe(updatedVariableName);
  });

  it('Test02 - The user should not be allowed to use anything other than variable names, numbers and operators', async () => {
    await createAssemblyPage.editFormulaDefinition(generateUniqueName(4), true);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(true);
  });

  it('Test03 - Using a non-existing variable name in the member formula defintion field, should show an error message underneath the member formula defintion field', async () => {
    expect(await createAssemblyPage.getFormulaDefinitionErrorString()).toBe('');
  });

  it('Test04 - When there is an error in the Formula definition field of Edit item member panel, an exclamatory icon representing the error state should be displayed in the formula column', async () => {
    expect(await createAssemblyPage.getFormulaStatusFromMemberItemRowByIndex(0)).toBe(
      jsonAssemblyData.formulaStatus.error
    );
  });

  it('Test05 - Entering a non-existing variable name in the member formula definition and then creating the same in add variable section should rectify the error underneath the member formula defintion field', async () => {
    await addVariableUtil.addVariable('cm', AssemblyGlobals.memberFormula);
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(false);
  });

  it('Test06 - When the error message in the formula definition field is rectified, the exclamatory icon in the Formula column should be replaced by a tick mark', async () => {
    expect(await createAssemblyPage.getFormulaStatusFromMemberItemRowByIndex(0)).toBe(
      jsonAssemblyData.formulaStatus.checked
    );
  });

  it('Test07 - Confirmation dialog should be displayed when the user tries to delete a variable which is in use by member formula definition', async () => {
    await createAssemblyPage.clickVariableMoreButton(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await createAssemblyPage.isVariableDeleteConfirmationModalDisplayed()).toBe(true);
  });

  it('Test08 - Verify the description of Confirm Delete Variable modal when the user tries to delete a variable which is in use by member formula definition', async () => {
    expect(await createAssemblyPage.getConfirmDeleteVariableModalDescription()).toBe(
      jsonAssemblyData.confirmDeleteVariable.descriptionVariableInUse
    );
  });

  it('Test09 - When the user deletes the variable that is in use by the member formula definition, the deleted variable name in the member formula definition should contain the prefix "Deleted_"', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    expect(await createAssemblyPage.getFormulaDefinition(true)).toBe('Deleted_' + AssemblyGlobals.variableName);
  });

  it('Test10 - When the user deletes the variable that is in use by the member formula definition, an error message should be displayed underneath the member formula defintion field', async () => {
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(true);
  });

  it('Test11 - It is not mandatory to define member formula', async () => {
    await createAssemblyPage.clearFormulaDefinition();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(false);
  });

  it('Test12 - The checkmark in the formula column of an assembly member row should vanish when the user deletes the formula', async () => {
    expect(await createAssemblyPage.getFormulaStatusFromMemberItemRowByIndex(0)).toBe(
      jsonAssemblyData.formulaStatus.unchecked
    );
  });
});
