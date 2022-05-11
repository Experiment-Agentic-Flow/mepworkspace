import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { SortTableGlobals } from '../../globals/sort-table-global';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const addVariablesUtil = new AddVariablesUtil();

describe('Assembly Variable Sort Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await addVariablesUtil.addMultipleVariables(3);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to sort the variables in ascending order based on the type by clicking on the type column header', async () => {
    await createAssemblyPage.sortTheVariableListBasedOnVariableName('asc');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test02 - The user should be able to sort the variables in descending order based on the type by double clicking on the type column header', async () => {
    await createAssemblyPage.clickVariableNameColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnVariableName('des');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test03 - The user should be able to sort the variables in ascending order based on the unit by clicking on the unit column header', async () => {
    await createAssemblyPage.clickVariableUnitColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnVariableUnit('asc');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test04 - The user should be able to sort the variables in descending order based on the unit by double clicking on the unit column header', async () => {
    await createAssemblyPage.clickVariableUnitColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnVariableUnit('des');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test05 - The user should be able to sort the variables in ascending order based on the min by clicking on the min column header', async () => {
    await createAssemblyPage.clickMinColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnMin('asc');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test06 - The user should be able to sort the variables in descending order based on the min by double clicking on the min column header', async () => {
    await createAssemblyPage.clickMinColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnMin('des');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test07 - The user should be able to sort the variables in ascending order based on the max by clicking on the max column header', async () => {
    await createAssemblyPage.clickMaxColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnMax('asc');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test08 - The user should be able to sort the variables in descending order based on the max by double clicking on the max column header', async () => {
    await createAssemblyPage.clickMaxColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnMax('des');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test09 - The user should be able to sort the variables in ascending order based on the init by clicking on the init column header', async () => {
    await createAssemblyPage.clickInitColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnInit('asc');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test10 - The user should be able to sort the variables in descending order based on the init by double clicking on the init column header', async () => {
    await createAssemblyPage.clickInitColumnHeader();
    await createAssemblyPage.sortTheVariableListBasedOnInit('des');
    expect(await SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });
});
