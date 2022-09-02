import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

describe('Project code min length validations', () => {
    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectProjectsFromLeftNav();
        await projectLandingPage.clickCreateProjectButton();
        await projectCreationPage.enterProjectName();
    });

    afterAll(async () => {
        await projectCreationPage.clickEscButton();
        await leftNavigationPage.selectProjectsFromLeftNav();
    });

  it('Test01 - Ensure that the project code field has no min length restrictions', async () => {
    await projectCreationPage.editProjectCode(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomRed()).toBe(false);
  });

});