import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";

describe('Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        done();
    })

    it('Test 1 - should not  display secondary navigation row', ()=>{
        expect(secondaryNavigationPage.isSecondaryNavRowDisplayed()).toBeFalsy();
    })

    it('Test 2 - should not display drawings link on the estimates page', () => {        
        expect(secondaryNavigationPage.isDrawingLinkDisplayed()).toBeFalsy();
    });

    it('Test 3 - should not display systems link on the estimates page', () => {
        expect(secondaryNavigationPage.isSystemsLinkDisplayed()).toBeFalsy();
    });

    it('Test 4 - should not display ticksheet link on the estimates page', () => {
        expect(secondaryNavigationPage.isTicksheetLinkDisplayed()).toBeFalsy();
    });

    it('Test 5 - should not display takeoff link on the estimates page', () => {
        expect(secondaryNavigationPage.isTakeoffLinkDisplayed()).toBeFalsy();
    });

    it('Test 6 - should not display drop down chevron on the estimates page', () => {
        expect(takeoffPage.isMenuButtonDisplayed()).toBeFalsy();
    });  
});