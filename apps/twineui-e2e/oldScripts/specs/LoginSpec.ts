import { browser } from 'protractor'
import { LoginPage } from '../pageObjects/loginPage';

const loginPage = new LoginPage();
const params = browser.params;

describe('Verify twine login', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });
});