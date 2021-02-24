import { QuotesSliderPage } from "../../../../page-models/estimates/summary/quotes-slider.page";
import { SummaryPage } from "../../../../page-models/estimates/summary/summary.page";

export class QuotesHelper {
    async sendQuoteRequestToForRows(contact: string, ...rowIndex): Promise<void> {
        const quotesSliderPage = new QuotesSliderPage();

        await new SummaryPage().grid.selectRows(rowIndex);
        await new SummaryPage().clickSendForQuoteButton();
        await quotesSliderPage.clickCreateContactDropDownList();
        await quotesSliderPage.enterContact(contact);
        await quotesSliderPage.selectContact();
        await quotesSliderPage.clickConfirmSendForQuoteButton();
    }
}