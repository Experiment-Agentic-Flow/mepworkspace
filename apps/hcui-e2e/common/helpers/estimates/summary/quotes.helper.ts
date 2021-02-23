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

    async setImapDetails(username: string, password: string) {
        const notifier = require('mail-notifier');

        const imap = {
            user: username,
            password: password,
            host: "imap.gmail.com",
            port: 993, // imap port
            tls: true,// use secure connection
            tlsOptions: { rejectUnauthorized: false },
            search: ["UNSEEN"]
        };

        let notifierClient = notifier(imap);

        return notifierClient; 
    }

    async getEmailInfo(username: string, password: string): Promise<any[]> {
        let notifierClient = await this.setImapDetails(username, password)

        const emailInfo = [];
        await new Promise((resolve) => {
            notifierClient
                .on('mail', mail => {
                    emailInfo.push(mail.from[0].address, mail.subject, JSON.stringify(mail.html));
                    resolve(emailInfo);
                })
                .start();
        })

        return emailInfo;
    }
}