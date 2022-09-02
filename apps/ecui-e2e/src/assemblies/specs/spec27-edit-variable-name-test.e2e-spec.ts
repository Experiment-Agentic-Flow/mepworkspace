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

const variableName = generateUniqueName(3);

describe('Edit Variable Name Field', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await addVariablesUtil.addMultipleVariables(2);
    await createAssemblyPage.clickVariableRowByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to edit the variable name in the Edit Formula Variable pane', async () => {
    await createAssemblyPage.editVariableName(variableName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(variableName);
  });

  it('Test02 - Changes made to the variable name field in the Edit Formula Variable panel should update the Name column of the current row in the Variables card', async () => {
    const varDetails: string[] = await createAssemblyPage.getVariableDetailsFromVariableRowByIndex(0);
    expect(varDetails[1]).toBe(variableName);
  });
});
