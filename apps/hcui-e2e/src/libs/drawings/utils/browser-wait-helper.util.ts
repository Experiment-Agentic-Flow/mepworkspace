import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { CreateViewDeleteEstimatesHelperUtil} from './create-view-delete-estimates-helper.util';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { protractor } from 'protractor/built/ptor';

export class BrowserWaitHelperUtil {
    
    browserWaitUntilVisibilityOf(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.visibilityOf(elementName),timeout);
    }

    browserWaitUntilInvisibilityOf(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.invisibilityOf(elementName),timeout);
    }

    browserWaitUntilElementIsClickable(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.elementToBeClickable(elementName),timeout, 'Element taking too long to appear in the DOM - elementToBeClickable');
    }

    browserWaitUntilDataGridChanges(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
    }

};