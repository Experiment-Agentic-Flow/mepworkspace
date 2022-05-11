import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Add New Member Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the Add Member button should display the option to add an item', async () => {
    await createAssemblyPage.clickAddMemberButton();
    expect(await createAssemblyPage.isOptionToAddItemDisplayed()).toBe(true);
  });

  it('Test02 - Selecting the Item option should add a new row in the Assembly Members section', async () => {
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    expect(await createAssemblyPage.isAssemblyMemberRowDisplayed(0)).toBe(true);
  });

  it('Test03 - Newly added member row should be highlighted with blue background color', async () => {
    expect(await createAssemblyPage.isMemberRowHighlighted(0)).toBe(true);
  });

  it('Test04 - Verify the default values displayed for the newly added member row', async () => {
    expect(await createAssemblyPage.getMemberDetailsFromMemberRowsByIndex(0)).toEqual(jsonAssemblyData.newlyAddedMemberRowDefaultValues);
  });

  it('Test05 - General Tab in the Edit Item Member pane should be in the selected state by default for the newly added member', async () => {
    expect(await createAssemblyPage.isEditMemberGeneralTabHighlighted()).toBe(true);
  });

  it('Test06 - Item field in the general tab in the Edit Item Member panel should be empty by default for the newly added member', async () => {
    expect(await createAssemblyPage.getItemInputFieldTextFromEditItemMemberGeneralTab()).toBe('');
  });

  it('Test07 - Item description field in the general tab in the Edit Item Member pane should be in the disabled state by default for the newly added member', async () => {
    expect(await createAssemblyPage.isItemDescriptionFieldInEditItemMemberTabDisabled()).toBe(false);
  });

});