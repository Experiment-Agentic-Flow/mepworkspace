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

describe('Item description field allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1);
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

  it('Test01 - Leading and trailing spaces should be trimmed from the Item Description field of Edit Item Member panel', async () => {
    await createAssemblyPage.editItemDescription(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await createAssemblyPage.getItemDescriptionInputFieldText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Item Description field of Edit Item Member panel should accept all characters', async () => {
    await createAssemblyPage.editItemDescription(jsonCommon.textInput.freeText);
    expect(await createAssemblyPage.isItemDescriptioFieldBorderBottomBlue()).toBe(true);
  });
});
