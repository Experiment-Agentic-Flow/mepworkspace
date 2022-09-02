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

let architectName: string;
let architectSearchTerm: string;

describe('Selecting an architect from the Architect drop down validation', () => {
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

  it("Test01 - The user should be able to add a new architect to the list by pressing the enter key after entering the architect's name", async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(5));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    architectName = await ProjectCreationGlobals.architectName;
    expect(await projectCreationPage.getListOfArchitectNames()).toContain(ProjectCreationGlobals.architectName);
  });

  it('Test02 - Shifting the focus away from the architect drop-down after entering the name of the new architect should add the newly entered architect name to the list', async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(5));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.getListOfArchitectNames()).toContain(ProjectCreationGlobals.architectName);
  });

  it('Test03 - Based on the entered search term, the architect list should be narrowed down to show the matches', async () => {
    architectSearchTerm = ProjectCreationGlobals.architectName.substring(0, 3);
    await projectCreationPage.editArchitectName(architectSearchTerm);
    expect(
      await projectCreationPage.isRelevantArchitectSuggestionsDisplayedForTheEnteredSearchTerm(architectSearchTerm)
    ).toBe(true);
  });

  it('Test04 - The user should not be allowed to add a duplicate entry into the architect drop-down list', async () => {
    await projectCreationPage.editArchitectName(architectName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await projectCreationPage.getListOfArchitectNames();
    expect(await projectCreationPage.hasDuplicates(ProjectCreationGlobals.listOfArchitectNames, architectName)).toBe(
      false
    );
  });

  it('Test05 - The user should be able to reset the architect field by clearing the architect drop-down text input area', async () => {
    await projectCreationPage.clearArchitectName();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await projectCreationPage.getArchitectName()).toBe('');
  });

  it('Test06 - The user should be allowed to select an architect from the list', async () => {
    await projectCreationPage.selectAnArchitectFromArchitectList(architectName);
    expect(await projectCreationPage.getArchitectName()).toBe(architectName);
  });

  
});
