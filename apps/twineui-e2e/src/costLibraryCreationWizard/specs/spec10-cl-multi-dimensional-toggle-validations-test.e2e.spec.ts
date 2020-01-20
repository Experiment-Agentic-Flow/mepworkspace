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

describe("Multi dimensional toggle validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - By default, enable multi-dimensional pricing toggle should be in disabled state", async () => {
    expect(await costLibraryCreationPage.multiDimensionalToggleIsDisable()).toBe(jsonCLCreationData.toggleEnableDisable.ToggleDisable);
  });

  it("Test02 - Verify that the user is able to enable multi-pricing toggle by clicking on it", async () => {
    expect(await costLibraryCreationPage.enableMultiPricingToggle()).toBe(true);
  });

  it("Test03 - Verify that the create button is disabled once the enable multi-pricing toggle is enabled", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

  it("Test04 - Verify that the user is able to disable multi-pricing toggle by clicking on it", async () => {
    await costLibraryCreationPage.disableMultiPricingToggle();
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });
});
