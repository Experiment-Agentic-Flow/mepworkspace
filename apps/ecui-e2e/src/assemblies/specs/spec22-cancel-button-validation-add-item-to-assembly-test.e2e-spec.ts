import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const createNewWBSUtil = new CreateNewWBSUtil();

const jsonCommon = require('../../common/testData/data.json');

let leftPaneItemsWhenAMinorIsSelected: string[];

describe('Cancel button validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems(WBSGlobals.wbsName, 2, 1, 2);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    leftPaneItemsWhenAMinorIsSelected = await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState();
    await addEstimateItemDialogPage.clickCancelButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the cancel button should not add the selected item', async () => {
    expect(await createAssemblyPage.getItemInputFieldTextFromEditItemMemberGeneralTab()).toBe('');
  });

  it('Test02 - Reopening the Add Item to Assembly dialog should resemble the exact left pane view the user left before cancelling out of the Add Item to Assembly dialog', async () => {
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      leftPaneItemsWhenAMinorIsSelected
    );
  });

  it('Test03 - The items which were there in the right pane should be retained if the user reopens the Add Item to Assembly dialog after adding items to the assembly', async () => {
    expect(await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane()).toEqual(2);
  });
});
