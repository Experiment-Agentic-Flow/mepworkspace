import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { NavigationHelperUtil } from './navigation-helper.utils';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage} from '../pages/view-estimates.page';

export class CreateViewDeleteEstimatesHelperUtil {

    createNewEstimate(estimateName){
        let honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickCreateEstimateButton();  

        let createEstimatePage = new CreateEstimatePage();
        createEstimatePage.enterEstimateName(estimateName);

        createEstimatePage.saveEstimate();
    };

    viewEstimate(estimateName){
        let honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickViewExistingEstimatesButton(); 

        let viewEstimatesPage = new ViewEstimatesPage();
        viewEstimatesPage.enterTheEstimateNameInSearchBox(estimateName);
    }

    deleteEstimate(estimateName) {
        this.viewEstimate(estimateName);
        let viewEstimatesPage = new ViewEstimatesPage();
        viewEstimatesPage.deleteEstimate();
    }
};