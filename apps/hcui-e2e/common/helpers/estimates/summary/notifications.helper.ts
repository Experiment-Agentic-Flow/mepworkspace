import { browser } from "protractor";
import { NotificationsFilterPopup, SummaryPage } from "../../../../page-models/estimates/summary/summary.page";

export enum NotificationsFor {
    MissingPrice,
    MissingLabor,
    PriceUpdate
}

export class NotificationsHelper {
    async showRowsWithNotifications(notificationFor: NotificationsFor): Promise<void> {
        await new SummaryPage().clickNotificationsToolbarIcon();

        if(notificationFor === NotificationsFor.MissingPrice){
            await new SummaryPage().clickViewMissingPriceButton();
        }
        if(notificationFor === NotificationsFor.MissingLabor){
            await new SummaryPage().clickViewMissingLaborButton();
        }
        if(notificationFor === NotificationsFor.PriceUpdate){
            await new SummaryPage().clickViewPriceUpdateButton();
        }
        
        await browser.sleep(2000);
        await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowFilteredRows);
        await browser.sleep(2000);
        await new SummaryPage().clickNotificationsToolbarIcon();
    }
    
    async showAllRows(notificationFor: NotificationsFor): Promise<void> {
        await new SummaryPage().clickNotificationsToolbarIcon();
    
        if(notificationFor === NotificationsFor.MissingPrice){
            await new SummaryPage().clickViewMissingPriceButton();
        }
        if(notificationFor === NotificationsFor.MissingLabor){
            await new SummaryPage().clickViewMissingLaborButton();
        }
        if(notificationFor === NotificationsFor.PriceUpdate){
            await new SummaryPage().clickViewPriceUpdateButton();
        }
        
        await browser.sleep(2000);
        await new SummaryPage().clickNotificationsFilterPopUp(NotificationsFilterPopup.ShowAllRows);
        await browser.sleep(2000);
        await new SummaryPage().clickNotificationsToolbarIcon();
    }
}
