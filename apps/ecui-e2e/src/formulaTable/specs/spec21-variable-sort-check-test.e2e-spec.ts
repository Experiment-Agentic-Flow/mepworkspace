import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { SortTableGlobals } from '../../globals/sort-table-global';import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();
const addVariablesUtil = new AddVariablesUtil();

describe('Variable Sort Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await addVariablesUtil.addMultipleVariables(2);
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
