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

  it("Test 01 - By default, Create button should be in enabled state", async () => {

    expect(costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);

  });

  it("Test 02 - Verify the presence of esc button", async () => {

    expect(costLibraryCreationPage.isEscButtonDisplayed()).toBe(true);

  });

  it("Test 03 - Verify the esc button text", async () => {

    expect(costLibraryCreationPage.getExcButtonText()).toBe(jsonCLCreationData.buttonText.esc);

  });

  it("Test 04 - Verify the create button text", async () => {

    expect(costLibraryCreationPage.getCreateButtonText()).toBe(jsonCLCreationData.buttonText.create);

  });

  it("Test 05 - Verify the cost library name field label text", async () => {

    expect(costLibraryCreationPage.getNameLabelText()).toBe(jsonCLCreationData.fieldLabel.name);

  });

  it("Test 06 - Verify the wbs bounding box field label text", async () => {

    expect(costLibraryCreationPage.getWBSLabelText()).toBe(jsonCLCreationData.fieldLabel.wbs);

  });

  it("Test 07 - Verify the multi pricing label text", async () => {

    expect(costLibraryCreationPage.getMultiPricingLabelText()).toBe(jsonCLCreationData.fieldLabel.multiPricing);

  });

  it("Test 08 - Verify the presence of multi pricing toggle", async () => {

    expect(costLibraryCreationPage.isMultiPricingToggleDisplayed()).toBe(true);

  });

  it("Test 09 - Verify the multi pricing hint text", async () => {

    expect(costLibraryCreationPage.getMultiPricingHintText()).toBe(jsonCLCreationData.hintText.multiPricing);

  });

  it("Test 10 - By default, Cost library should have a name", async () => {

    expect(costLibraryCreationPage.getCostLibraryName()).toContain(jsonCLCreationData.expectedText.defaultCLName);

  });

  it("Test 11 - By default, Cost library name field should have the cursor focus", async () => {

    expect(costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);

  });

})