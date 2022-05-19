import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { browser, protractor } from 'protractor';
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

const jsonCommon = require('../../common/testData/data.json');

describe('Item description fundamental check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 2);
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
  
  it('Test01 - The user should be allowed to access other components in the page when there is an error in the Item Description field of Edit Item Member panel', async () => {
    await createAssemblyPage.editItemDescription(generateUniqueName(310));
    expect(await createAssemblyPage.isAddVariableButtonEnabled()).toBe(true);
  });

  it('Test02 - Switching between different tabs in the Edit Item Member panel should retain the max length error in the item description field', async () => {
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    await createAssemblyPage.clickEditItemMemberGeneralTab();
    expect(await createAssemblyPage.isItemDescriptioFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Edit Item Member pane should always retain the previous valid entries upon switching between different members in the assembly member card', async () => {
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.selectMemberRowByIndex(1);
    expect(await createAssemblyPage.getItemDescriptionTextFromEditItemMemberTab()).toBe(
      ItemsPageGlobals.itemDescription
    );
  });

  it('Test04 - Item description can be blank', async () => {
    await createAssemblyPage.clearItemDescriptionInputField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.isItemDescriptioFieldBorderBottomRed()).toBe(false);
  });

});
