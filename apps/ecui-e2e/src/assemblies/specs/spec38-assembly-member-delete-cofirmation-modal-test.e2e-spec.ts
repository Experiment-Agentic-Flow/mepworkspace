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
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createCLItems = new CreateCLItems();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonAssemblyData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe('Assembly member more-delete', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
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

  it('Test01 - Clicking on the more button should display the delete option', async () => {
    await createAssemblyPage.clickMemberMoreButtonByIndex(0);
    expect(await createAssemblyPage.isMemberDeleteOptionDisplayed()).toBe(true);
  });

  it('Test02 - If the user tries to delete a member row for which item code and item description fields are not yet defined, then the member should get deleted without the confirmation dialog', async () => {
    await createAssemblyPage.clickMemberDeleteOptionByIndex(0);
    expect(await createAssemblyPage.getMemberItemsRowCount()).toEqual(1);
  });

  it('Test03 - Right pane should show the details of the next member in the list as soon as the user deletes the current member', async () => {
    expect(await createAssemblyPage.getItemDescriptionTextFromEditItemMemberTab()).toBe(
      ItemsPageGlobals.itemDescription
    );
  });

  it('Test04 - Confirmation dialog should be displayed when the user tries to delete a member which has item code and item description defined for it', async () => {
    await createAssemblyPage.clickMemberMoreButtonByIndex(0);
    await createAssemblyPage.clickMemberDeleteOptionByIndex(0);
    expect(await createAssemblyPage.isMemberDeleteConfModalDisplayed()).toBe(true);
  });

  it('Test05 - Verify the title of Confirm Delete Member modal', async () => {
    expect(await createAssemblyPage.getMemberDeleteConfirmationModalTitle()).toBe(
      jsonAssemblyData.confirmDeleteMember.title
    );
  });

  it('Test06 - Verify the description of Confirm Delete Member dialog box', async () => {
    expect(await createAssemblyPage.getMemberConfirmDeleteModalDescription()).toBe(
      jsonAssemblyData.confirmDeleteMember.description
    );
  });

  it('Test07 - Deleted member should not be part of members card', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    expect(await createAssemblyPage.getMemberItemsRowCount()).toEqual(0);
  });

  it('Test08 - Right pane should go blank as soon as the user deletes the last available member in the list', async () => {
    expect(await createAssemblyPage.isRightPaneEmpty()).toBe(true);
  });
});
