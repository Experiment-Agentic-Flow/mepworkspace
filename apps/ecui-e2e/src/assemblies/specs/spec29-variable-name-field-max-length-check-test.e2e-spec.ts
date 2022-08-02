import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe('Variable name field max length check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await createAssemblyPage.clickAddVariableButton();
    // await createAssemblyPage.selectDimensionalOption();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Variable name field has to accept upto 300 characters', async () => {
    await createAssemblyPage.editVariableName(generateUniqueName(300));
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Variable name field must be no more than 300 characters long', async () => {
    await createAssemblyPage.editVariableName(generateUniqueName(310));
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the max length error string displayed under the variable name field', async () => {
    expect(await createAssemblyPage.getVariableNameErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it('Test04 - On clearing the 301st character max length error message has to disappear from the variable name field', async () => {
    await createAssemblyPage.clickVariableNameField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });
});
