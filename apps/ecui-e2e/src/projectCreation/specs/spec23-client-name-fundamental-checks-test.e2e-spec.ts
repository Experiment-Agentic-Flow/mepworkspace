import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Client name fundamental checks', () => {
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

    it('Test01 - By default, client name field should be blank', async () => {
        expect(await projectCreationPage.getClientName()).toBe('');
    });

});