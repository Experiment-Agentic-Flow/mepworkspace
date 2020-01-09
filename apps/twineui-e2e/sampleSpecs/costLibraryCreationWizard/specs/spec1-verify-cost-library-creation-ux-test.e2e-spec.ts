import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";

const librariesPage = new LibrariesPage();
const costLibraryCreationPage = new CostLibraryCreationPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Verify the UX of cost library creation wizard", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickOnEscButton();
  });

  it("Test01 - By default, Create button should be in enabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test02 - Verify the presence of esc button", async () => {
    expect(await costLibraryCreationPage.isEscButtonDisplayed()).toBe(true);
  });

  it("Test03 - Verify the esc button text", async () => {
    expect(await costLibraryCreationPage.getExcButtonText()).toBe(jsonCLCreationData.buttonText.esc);
  });

  it("Test04 - Verify the create button text", async () => {
    expect(await costLibraryCreationPage.getCreateButtonText()).toBe(jsonCLCreationData.buttonText.create);
  });

  it("Test05 - Verify the cost library name field label text", async () => {
    expect(await costLibraryCreationPage.getNameLabelText()).toBe(jsonCLCreationData.fieldLabel.name);
  });

  it("Test06 - Verify the wbs bounding box field label text", async () => {
    expect(await costLibraryCreationPage.getWBSLabelText()).toBe(jsonCLCreationData.fieldLabel.wbs);
  });

  it("Test07 - Verify the multi pricing label text", async () => {
    expect(await costLibraryCreationPage.getMultiPricingLabelText()).toBe(jsonCLCreationData.fieldLabel.multiPricing);
  });

  it("Test08 - Verify the presence of multi pricing toggle", async () => {
    expect(await costLibraryCreationPage.isMultiPricingToggleDisplayed()).toBe(true);
  });

  it("Test09 - Verify the multi pricing hint text", async () => {
    expect(await costLibraryCreationPage.getMultiPricingHintText()).toBe(jsonCLCreationData.hintText.multiPricing);
  });

  it("Test10 - By default, Cost library should have a name", async () => {
    expect(await costLibraryCreationPage.getCostLibraryName()).toContain(jsonCLCreationData.expectedText.defaultCLName);
  });

  it("Test11 - By default, Cost library name field should have the cursor focus", async () => {
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

});