import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import { async } from 'q';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

let clientName: string;
let clientSearchTerm: string;

describe('Selecting a client name from the client drop down validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectNameAndClickNextButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it("Test01 - The user should be able to add a new client to the list by pressing the enter key after entering the client's name", async () => {
    await projectCreationPage.editClientName(generateUniqueName(5));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    clientName = await ProjectCreationGlobals.clientName;
    expect(await projectCreationPage.getListOfClientNames()).toContain(ProjectCreationGlobals.clientName);
  });

  it('Test02 - Shifting the focus away from the client drop-down after entering the name of the new client should add the newly entered client name to the list', async () => {
    await projectCreationPage.editClientName(generateUniqueName(5));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.getListOfClientNames()).toContain(ProjectCreationGlobals.clientName);
  });

  it('Test03 - Based on the entered search term, the client list should be narrowed down to show the matches', async () => {
    clientSearchTerm = ProjectCreationGlobals.clientName.substring(0, 3);
    await projectCreationPage.editClientName(clientSearchTerm);
    expect(
      await projectCreationPage.isRelevantClientNameSuggestionsDisplayedForTheEnteredSearchTerm(clientSearchTerm)
    ).toBe(true);
  });

  it('Test04 - The user should not be allowed to add a duplicate entry into the client drop-down list', async () => {
    await projectCreationPage.editClientName(clientName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await projectCreationPage.getListOfClientNames();
    expect(await projectCreationPage.hasDuplicates(ProjectCreationGlobals.listOfClientNames, clientName)).toBe(
      false
    );
  });

  it('Test05 - The user should be able to reset the client field by clearing the client drop-down text input area', async () => {
    await projectCreationPage.clearClientName();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await projectCreationPage.getClientName()).toBe('');
  });

  it('Test06 - The user should be allowed to select a client from the list', async () => {
    await projectCreationPage.selectAClientNameFromClientNamesList(clientName);
    expect(await projectCreationPage.getClientName()).toBe(clientName);
  });
});
