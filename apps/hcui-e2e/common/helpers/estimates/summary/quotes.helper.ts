import { browser } from "protractor";
import { QuotesSliderPage } from "../../../../page-models/estimates/summary/quotes-slider.page";
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";

export class QuotesHelper {
    async sendQuoteRequestToForRows(quoteName: string, contact: string, ...rowIndex): Promise<void> {
        const quotesSliderPage = new QuotesSliderPage();

        await new SummaryPage().grid.selectRows(rowIndex);
        await new SummaryPage().clickSendForQuoteButton();
        await browser.sleep(1500);
        await quotesSliderPage.enterQuoteName(quoteName);
        await browser.sleep(1000);
        await quotesSliderPage.enterContact(contact);
        await quotesSliderPage.clickConfirmSendForQuoteButton();
        await browser.sleep(7000);
    }
}