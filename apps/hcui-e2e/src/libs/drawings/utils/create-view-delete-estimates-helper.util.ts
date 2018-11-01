import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { NavigationHelperUtil } from './navigation-helper.util';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage} from '../pages/view-estimates.page';

export class CreateViewDeleteEstimatesHelperUtil {

    createNewEstimate(estimateName){
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickCreateEstimateButton();  

        const createEstimatePage = new CreateEstimatePage();
        createEstimatePage.enterEstimateName(estimateName);

        createEstimatePage.saveEstimate();
    };

    viewEstimate(estimateName){
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickViewExistingEstimatesButton(); 
    }

    deleteEstimate(estimateName) {
        this.viewEstimate(estimateName);
        browser.sleep(2000);
        const viewEstimatesPage = new ViewEstimatesPage();
        viewEstimatesPage.deleteEstimate();
    }
};