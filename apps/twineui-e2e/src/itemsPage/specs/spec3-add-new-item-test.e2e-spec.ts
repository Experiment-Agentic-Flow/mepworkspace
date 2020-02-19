import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe("Add new item validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Description field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isDescriptionFieldEnabled()).toBe(true);
  });

  it("Test02 - Units dropbox field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isUnitsDropboxFieldEnabled()).toBe(true);
  });

  // it("Test03 - Formula dropbox field should be enabled the user enters an item code", async () => {
  //   expect(await itemsPage.isFormulaDropboxFieldEnabled()).toBe(true);
  // });

  it("Test04 - Cost category dropbox field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isCostCategoryFieldEnabled()).toBe(true);
  });

  it("Test05 - Cost type tab should be in selected state once the user enters an item code", async () => {
    expect(await itemsPage.isCostsTabSelected(0)).toBe(true);
  });
})
