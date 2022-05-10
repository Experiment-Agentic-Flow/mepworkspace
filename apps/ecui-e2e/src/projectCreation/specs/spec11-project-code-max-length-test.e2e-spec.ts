import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Project code Max length validations', () => {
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

  it('Test01 - Project code field has to accept upto 65 characters', async () => {
    await projectCreationPage.editProjectCode(generateUniqueName(65));
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Project code field must be no more than 65 characters', async () => {
    await projectCreationPage.editProjectCode(generateUniqueName(68));
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the max length error sting', async () => {
    expect(await projectCreationPage.getCodeErrorString()).toBe(jsonCommon.errorString.maxLength65char);
  });

  it('Test04 - Next button should be in the disabled state when there is the max length error in the project code field', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });

  it('Test05 - On clearing the 66th character max length error message has to disappear', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test06 - Next button should get enabled once the user rectifies the max length error displayed under the project code field', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });

});