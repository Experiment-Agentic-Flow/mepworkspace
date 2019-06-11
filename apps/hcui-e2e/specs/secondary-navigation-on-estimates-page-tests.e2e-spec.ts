import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";

describe('Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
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
        expect(takeoffPage.isDropDownChevronDisplayed()).toBeFalsy();
    });  
});