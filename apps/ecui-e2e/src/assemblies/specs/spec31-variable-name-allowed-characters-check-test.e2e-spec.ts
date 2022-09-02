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

describe('Variable name field allowed characters check', () => {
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

  it('Test01 - Leading and trailing spaces should be trimmed from the folder name field', async () => {
    await createAssemblyPage.editVariableName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Variable name field should accept alphanumeric characters ', async () => {
    await createAssemblyPage.editVariableName(generateUniqueName(30, 'alphanumericCharacters'));
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Variable name field should accept all the special characters ', async () => {
    await createAssemblyPage.editVariableName(jsonCommon.textInput.specialCharacters);
    expect(await createAssemblyPage.isVariableNameFieldBorderBottomBlue()).toBe(true);
  });
});
