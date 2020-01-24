import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Cost Library name field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - By default, Cost Library name field should have the cursor focus", async () => {
    browser.sleep(2000)
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, Cost Library should have a name", async () => {
    expect(await costLibraryCreationPage.getCostLibraryName()).toContain(jsonCLCreationData.expectedText.defaultCLName);
  });

  it("Test03 - By default, the create button should be in the enabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });

});
