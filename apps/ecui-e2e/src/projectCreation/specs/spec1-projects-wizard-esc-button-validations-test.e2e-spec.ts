import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

describe('Project creation wizard Esc button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  beforeEach(async () => {
    await projectLandingPage.clickCreateProjectButton();
  });

  it('Test01 - Clicking on Esc button should close the Project creation wizard', async () => {
    await projectCreationPage.clickEscButton();
    expect(await projectLandingPage.isCreateProjectButtonDisplayed()).toBe(true);
  });

  it('Test02 - Pressing the Esc key(keybord) should close the Project creation Wizard', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ESCAPE);
    expect(await projectLandingPage.isCreateProjectButtonDisplayed()).toBe(true);
  });

  it('Test03 - Pressing the enter key when the Esc button has the tab focus should close the creation wizard', async () => {
   await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ENTER);
    expect(await projectLandingPage.isCreateProjectButtonDisplayed()).toBe(true);
  });

  it('Test04 - Pressing the spacebar key when the Esc button has the tab focus should close the creation wizard', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.SPACE);
    expect(await projectLandingPage.isCreateProjectButtonDisplayed()).toBe(true);
  });
});
