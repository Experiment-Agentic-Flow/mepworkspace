import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const itemsPage = new ItemsPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const createCLItems = new CreateCLItems();

const jsonCommon = require('../../common/testData/data.json');

describe('Right pane validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryAndAssociateAllTheOnlineWBSesToIt();
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 3, 1);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The right pane has to be populated with the items once the user selects a minor(for a 3-level WBS) from the left pane that has items already attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });

  it('Test02 - The right pane should go blank if the user selects a minor(for a 3-level WBS) which has got no items attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test03 - The items populated in the middle pane should change dynamically upon selecting a different minor which has got items attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });

  it('Test04 - The right pane should go blank if the user selects a different WBS from the WBS dropdown list', async () => {
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test05 - Every time when the user selects a different WBS from the WBS dropdown list the WBS tree in the left pane should be in the collapsed state', async () => {
    expect(await addEstimateItemDialogPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });
});
