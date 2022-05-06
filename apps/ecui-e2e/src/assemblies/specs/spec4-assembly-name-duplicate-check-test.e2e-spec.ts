import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';

const itemsPage = new ItemsPage();
const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Assembly name duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickCLNameBreadCrumb();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate assembly name error message is not displayed until the user tabs out of the assembly name field', async () => {
    await assembliesPage.clickAddButton();
    await createAssemblyPage.enterAssemblyName(AssemblyGlobals.assemblyName);
    expect(createAssemblyPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs out of the assembly name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(createAssemblyPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - The user should not be allowed to access other components in the page when there is an error in the assembly name field', async () => {
    await createAssemblyPage.clickAssemblyCodeTextInput();
    expect(await browser.driver
      .switchTo()
      .activeElement()
      .getAttribute('id')).toBe(jsonAssemblyData.assemblyNameFieldId);
  });

  it('Test04 - Duplicate assembly name error message should disappear once the user rectifies the error', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(createAssemblyPage.isNameFieldBorderBottomRed()).toBe(false);
  });

  it('Test05 -Duplicate assembly names should be allowed across cost libraries', async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly(AssemblyGlobals.assemblyName);
    expect(createAssemblyPage.isNameFieldBorderBottomRed()).toBe(false);
  });
});
