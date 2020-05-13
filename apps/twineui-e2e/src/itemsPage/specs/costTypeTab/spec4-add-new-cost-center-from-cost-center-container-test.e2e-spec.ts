import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');


describe("add new cost center from cost center container and its impact in costs tab", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });


  it("Test01- User should be able to add a new cost center by hitting ENTER after he/she completes typing text", async () => {
    await itemsPage.costCenterTextBox.sendKeys(jsonItems.inputText.costCenter1, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(1)).toBe(jsonItems.inputText.costCenter1);
  });

  it("Test02- Verify that newly created cost center chip is in enabled state", async () => {
    expect(await itemsPage.verifyCostCenterChipIsInEnabledState(1)).toBe(true);
  });

  it("Test03- Verify whether the added cost center chip is displayed in the cost type tab", async () => {
    await itemsPage.getCostCenterText(1);
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toContain(ItemsPageGlobals.costCenterName);
  });

  it("Test04- User should be able to add a new cost center by hitting TAB after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter2, protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(2)).toBe(jsonItems.inputText.costCenter2);
  });

});