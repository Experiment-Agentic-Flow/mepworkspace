import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const addVariablesUtil = new AddVariablesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');

let variableName: string;

describe('Edit Variable Name Field', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await addVariablesUtil.addMultipleVariables(2);
    await createAssemblyPage.clickVariableRowByIndex(0);
    variableName = await createAssemblyPage.getVariableNameInputFieldText();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should not be allowed to tab out from the variable name field by leaving it blank', async () => {
    await createAssemblyPage.clearVariableNameInputField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the required field error message displayed under variable name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createAssemblyPage.getVariableNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test03 - Switching between different tabs in the Edit Formula Variable panel should retain the error in the variable name field', async () => {
    await createAssemblyPage.clickUnitSettingsTab();
    await createAssemblyPage.clickEditFormulaVariableGeneralTab();
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Edit Formula Variable pane should always retain the previous valid entries upon switching between different variables in the variables card', async () => {
    await createAssemblyPage.clickVariableRowByIndex(1);
    await createAssemblyPage.clickVariableRowByIndex(0);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(variableName);
  });
});
