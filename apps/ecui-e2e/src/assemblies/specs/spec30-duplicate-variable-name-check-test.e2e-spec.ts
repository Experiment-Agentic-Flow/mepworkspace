import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const addVariablesUtil = new AddVariablesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Duplicate variable name check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await addVariablesUtil.addMultipleVariables(2);
    await createAssemblyPage.getVariableNameInputFieldText();
    await createAssemblyPage.clickVariableRowByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate variable name error message is not displayed until the user tabs out of the variable name field', async () => {
    await createAssemblyPage.editVariableName(AssemblyGlobals.variableName);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the variable name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the duplicate variable name error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await createAssemblyPage.getVariableNameErrorString()).toBe(
      jsonAssemblyData.errorString.duplicateVariableName
    );
  });

  it('Test04 - Duplicate variable name error message should disappear once the user rectifies the error', async () => {
    await createAssemblyPage.clickVariableRowByIndex(1);
    await createAssemblyPage.clickVariableRowByIndex(0);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomWhite()).toBe(true);
  });
});
