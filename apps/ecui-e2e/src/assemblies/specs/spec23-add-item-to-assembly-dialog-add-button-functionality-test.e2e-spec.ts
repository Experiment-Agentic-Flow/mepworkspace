import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

let leftPaneItemsWhenAMinorIsSelected: string[];

describe('Add item to assembly - Add button functionality', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems(WBSGlobals.wbsName, 2, 1, 1);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    leftPaneItemsWhenAMinorIsSelected = await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState();
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - As soon as the user clicks add button, item field in the Edit Item Member panel should be populated with selected members WBS minor code and item code', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.clickAddButton();
    expect(await createAssemblyPage.getItemInputFieldTextFromEditItemMemberGeneralTab()).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + ItemsPageGlobals.itemCode
    );
  });

  it('Test02 - Item description field in the Edit Item Member panel should be populated with selected members description as soon as the user clicks the add button', async () => {
    expect(await createAssemblyPage.getItemDescriptionTextFromEditItemMemberTab()).toBe(
      ItemsPageGlobals.itemDescription
    );
  });

  it('Test03 - Item code, Name and Unit columns of the newly added member row should be populated with selected members respective details', async () => {
    expect(await createAssemblyPage.getMemberDetailsFromMemberRowsByIndex(0)).toEqual([
      '1',
      'Item',
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + ItemsPageGlobals.itemCode,
      ItemsPageGlobals.itemDescription,
      ItemsPageGlobals.unitsComboboxValue,
      '',
      ''
    ]);
  });

  it('Test04 - Reopening the Add Item to Assembly dialog should resemble the exact left pane view the user left before adding item to assembly', async () => {
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      leftPaneItemsWhenAMinorIsSelected
    );
  });

  it('Test05 - The items which were there in the right pane should be retained if the user reopens the Add Item to Assembly dialog after adding items to the assembly', async () => {
    expect(await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane()).toEqual(1);
  });
});
