import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";

describe('Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
    })

    it('should not  display secondary navigation row', ()=>{
        expect(secondaryNavigationPage.isSecondaryNavRowDisplayed()).toBeFalsy();
    })

    it('should not display drawings link on the estimates page', () => {        
        expect(secondaryNavigationPage.isDrawingLinkDisplayed()).toBeFalsy();
    });

    it('should not display systems link on the estimates page', () => {
        expect(secondaryNavigationPage.isSystemsLinkDisplayed()).toBeFalsy();
    });

    it('should not display ticksheet link on the estimates page', () => {
        expect(secondaryNavigationPage.isTicksheetLinkDisplayed()).toBeFalsy();
    });

    it('should not display takeoff link on the estimates page', () => {
        expect(secondaryNavigationPage.isTakeoffLinkDisplayed()).toBeFalsy();
    });

    it('should not display drop down chevron on the estimates page', () => {
        expect(takeoffPage.isDropDownChevronDisplayed()).toBeFalsy();
    });  
});