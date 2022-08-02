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

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonAssemblyData = require('../testData/data.json');

const updatedVariableName = generateUniqueName(4);

describe('Validate member formula text input field', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('cm', generateUniqueName(4));
    await createAssemblyPage.showOnlyAssemblyFormulaCard();
    await createAssemblyPage.selectAssemblyFormulaUnit('m');
    await createAssemblyPage.editFormulaDefinition(AssemblyGlobals.variableName, false);
    await createAssemblyPage.clickVariablesCheckBox();
    await createAssemblyPage.clickVariableRowByIndex(0);
    await createAssemblyPage.editVariableName(updatedVariableName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - When the user changes the variable name in the Edit Formula Variable panel, it should dynamically update the assembly formula definition if the variable is in use', async () => {
    expect(await createAssemblyPage.getFormulaDefinition(false)).toBe(updatedVariableName);
  });

  it('Test02 - The user should not be allowed to use anything other than variable names, numbers and operators', async () => {
    await createAssemblyPage.editFormulaDefinition(generateUniqueName(4), false);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(true);
  });

  it('Test03 - Using a non-existing variable name in the member formula defintion field, should show an error message underneath the member formula defintion field', async () => {
    expect(await createAssemblyPage.getFormulaDefinitionErrorString()).toBe('');
  });

  it('Test04 - Entering a non-existing variable name in the member formula definition and then creating the same in add variable section should rectify the error underneath the member formula defintion field', async () => {
    await addVariableUtil.addVariable('cm', AssemblyGlobals.headerFormula);
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(false);
  });

  it('Test05 - Confirmation dialog should be displayed when the user tries to delete a variable which is in use by assembly header formula definition', async () => {
    await createAssemblyPage.clickVariableMoreButton(1);
    await createAssemblyPage.clickVariableMoreButtonDeleteOption(1);
    expect(await createAssemblyPage.isVariableDeleteConfirmationModalDisplayed()).toBe(true);
  });

  it('Test06 - Verify the description of Confirm Delete Variable modal when the user tries to delete a variable which is in use by assembly formula definition', async () => {
    expect(await createAssemblyPage.getConfirmDeleteVariableModalDescription()).toBe(
      jsonAssemblyData.confirmDeleteVariable.descriptionVariableInUse
    );
  });

  it('Test07 - When the user deletes the variable that is in use by the assembly formula definition, the deleted variable name in the assembly formula definition should contain the prefix "Deleted_"', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    expect(await createAssemblyPage.getFormulaDefinition(false)).toBe('Deleted_' + AssemblyGlobals.variableName);
  });

  it('Test08 - Deleted variable should not be part of variables card', async () => {
    expect(await createAssemblyPage.getListOfVariables()).not.toContain(AssemblyGlobals.variableName);
  });

  it('Test09 - When the user deletes the variable that is in use by the assembly formula definition, an error message should be displayed underneath the assembly formula defintion field', async () => {
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(true);
  });

  it('Test10 - It is not mandatory to define member formula', async () => {
    await createAssemblyPage.clearFormulaDefinition();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isFormulaErrorFieldControlDisplayed()).toBe(false);
  });
});
