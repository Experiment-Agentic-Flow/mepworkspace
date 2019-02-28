import { browser, by, promise } from 'protractor';

export class SummaryPage {
    pipingItemsLink = browser.element(by.css('[data-test="piping-items-link"]'))
    jobItemsLink = browser.element(by.css('[data-test="job-items-link"]'))

    clickJobItemsLink() : void {
        this.jobItemsLink.click();
    }

    clickPipingItemsLink() : void {
        this.pipingItemsLink.click();
    }
}