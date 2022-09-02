import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { SortTableGlobals } from '../../globals/sort-table-global';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createCLItems = new CreateCLItems();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Sort assembly members card', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 3);
    await createNewAssembliesUtil.createNewAssembly();
    await addMemberUtil.openAddToAssemblyDialog();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addMemberUtil.selectItemsFromTheRightPaneAndAddToAssembly();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to sort the assembly members in ascending order based on the type by clicking on the type column header', async () => {
    await createAssemblyPage.clickTypeColumnHeaderMembersCard();
    await createAssemblyPage.sortTheMemberListBasedOnMemberType('asc');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test02 - The user should be able to sort the assembly members in descending order based on the type by double clicking on the type column header', async () => {
    await createAssemblyPage.clickTypeColumnHeaderMembersCard();
    await createAssemblyPage.sortTheMemberListBasedOnMemberType('des');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test03 - The user should be able to sort the assembly members in ascending order based on the item code by clicking on the item code column header', async () => {
    await createAssemblyPage.clickItemCodeColumnHeaderMembersCard();
    await createAssemblyPage.sortTheMemberListBasedOnItemCode('asc');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test04 - The user should be able to sort the assembly members in descending order based on the item code by double clicking on the item code column header', async () => {
    await createAssemblyPage.clickItemCodeColumnHeaderMembersCard();
    await createAssemblyPage.sortTheMemberListBasedOnItemCode('des');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test05 - The user should be able to sort the assembly members in ascending order based on the name by clicking on the name column header', async () => {
    await createAssemblyPage.clickMemberNameColumnHeader();
    await createAssemblyPage.sortTheMemberListBasedOnName('asc');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test06 - The user should be able to sort the assembly members in descending order based on the name by double clicking on the name column header', async () => {
    await createAssemblyPage.clickMemberNameColumnHeader();
    await createAssemblyPage.sortTheMemberListBasedOnName('des');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });

  it('Test07 - The user should be able to sort the assembly members in ascending order based on the formula unit by clicking on the unit column header', async () => {
    await createAssemblyPage.clickMemberNameColumnHeader();
    await createAssemblyPage.sortTheMemberListBasedOnFormulaUnit('asc');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInAscOrder);
  });

  it('Test08 - The user should be able to sort the assembly members in descending order based on the formula unit by double clicking on the unit column header', async () => {
    await createAssemblyPage.clickMemberNameColumnHeader();
    await createAssemblyPage.sortTheMemberListBasedOnFormulaUnit('des');
    expect(SortTableGlobals.listOfItemsInAColumn).toEqual(SortTableGlobals.listItemsSortedInDesOrder);
  });
});
