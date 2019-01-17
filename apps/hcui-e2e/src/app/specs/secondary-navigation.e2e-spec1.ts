import { HoneycombIndexPage } from "../pages/honeycomb-index.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../libs/authenticate/utils/login-helper.util";
import { browser } from "protractor";

describe('Secondary navigation on estimates page', () => {
    const indexPage = new HoneycombIndexPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
    })

    it('should not display secondary nav row',()=>{
        browser.get(browser.baseUrl + '/estimates');
        expect(indexPage.isSecondaryNavRowDisplayed()).toBeFalsy();
    })

    it('should not display drawings link on the estimates page', () => {        
        expect(indexPage.isDrawingLinkDisplayed()).toBeFalsy();
    });

    it('should not display systems link on the estimates page', () => {
        expect(indexPage.isSystemsLinkDisplayed()).toBeFalsy();
    });

    it('should not display ticksheet link on the estimates page', () => {
        expect(indexPage.isTicksheetLinkDisplayed()).toBeFalsy();
    });

    it('should not display takeoff link on the estimates page', () => {
        expect(indexPage.isTakeoffLinkDisplayed()).toBeFalsy();
    });

    it('should not display drop down chevron on the estimates page', () => {
        expect(indexPage.isDropDownChevronDisplayed()).toBeFalsy();
    });  
});