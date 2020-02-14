import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";

const costLibraryCardsPage = new CostLibraryCardsPage();
const costLibraryCreationPage = new CostLibraryCreationPage();

const jsonCostLibraryCreationData = require('../../costLibraryCreationWizard/testData/data.json');

describe("Add Cost Library Button Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Clicking the Add Cost Library Button should take the user to the Cost Library Creation Wizard", async () => {
    await costLibraryCardsPage.clickAddCostLibraryButton();
    expect(await costLibraryCreationPage.getWizardTitle()).toBe(jsonCostLibraryCreationData.titles.pageTitle);
  });


});