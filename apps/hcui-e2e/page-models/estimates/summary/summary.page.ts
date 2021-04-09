import { browser, by, element, ElementFinder, protractor } from 'protractor';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';
import { CommonGridsPage } from '../../common/common-grids.page';

import {
  SummaryGridCommonColumns,
  SummaryGridSwissColumns,
  SummaryGridUKColumns,
  SummaryGridUSElectricalColumns,
} from './summary-grid.columns';

export enum NotificationsFilterPopup {
  ShowAllRows = 'Show All Rows ',
  ShowFilteredRows = 'Show Only Rows With This Notification '
}
export class SummaryGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}

export class SummaryPage {
  get grid(): SummaryGrid {
    return new SummaryGrid('summaryGrid', SummaryGridCommonColumns);
  }

  get gridSwiss(): SummaryGrid {
    return new SummaryGrid('summaryGrid', SummaryGridSwissColumns);
  }

  get gridUK(): SummaryGrid {
    return new SummaryGrid('summaryGrid', SummaryGridUKColumns);
  }

  get gridUSElectrical(): SummaryGrid {
    return new SummaryGrid('summaryGrid', SummaryGridUSElectricalColumns);
  }

  summaryGrid = browser.element(by.id('summaryGrid'));
  sendForQuoteButton = browser.element(by.id("send-quote-button-action"));
  notificationsToolbarIcon = browser.element(by.id('summaryNoticationsToolbarItem'));
  allNotificationBoxes = browser.element(by.tagName('mep-summary-notifications')).all(by.tagName('mep-notification-box'));
  viewMissingLaborButton = browser.element(by.id('missingLaborViewBtn'));
  viewMissingPriceButton = browser.element(by.id('missingPriceViewBtn'));
  viewPriceUpdateButton = browser.element(by.id('pricingUpdateViewBtn'));
  viewMenuPopUP = browser.element(by.cssContainingText('a','Show Only Rows With This Notification '));
  sizeColumn = element(by.id('summaryGrid')).element(by.css("div[class='dx-datagrid-headers']")).element(by.css("tr[class^='dx-row dx-column-lines']")).element(by.css('[data-test-header="sizeString"]'));
  takeoffLink = element(by.id('takeoff-link'));
  footerRow = this.summaryGrid.element(by.css('div[class="dx-datagrid-total-footer"]')).element(by.tagName('tbody')).all(by.css('tr[class="dx-row"]')).first();
  footerPriceTotal = this.footerRow.all(by.css('div[class$="overall-total"]')).first();
  footerLaborTotal = this.footerRow.all(by.css('div[class$="overall-total"]')).last();
  updatePricesButton = element(by.cssContainingText('.theme-button-primary','Update Prices'));
  itemsGroupingButton = browser.element(by.id('itemGroupingBtn'));
  getNotificationFilterPopUp(popUp: NotificationsFilterPopup): ElementFinder { return browser.element(by.cssContainingText('a',''+popUp))}

  async clickItemsGroupingButton(): Promise<void> {
    await new EventHandler().Click(this.itemsGroupingButton);
}

  async clickUpdatePricesButton(): Promise<void> {
    await this.updatePricesButton.click();
    await browser.sleep(2000);
  }

  async clickNotificationsFilterPopUp(popUp: NotificationsFilterPopup): Promise<void> {
    await browser.actions().mouseMove(this.getNotificationFilterPopUp(popUp)).perform();
    await browser.sleep(1500)
    await this.getNotificationFilterPopUp(popUp).click();
  }

  async clickNotificationsToolbarIcon(): Promise<void> {
    await new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.notificationsToolbarIcon, 10000);
    await new EventHandler().Click(this.notificationsToolbarIcon);
  }

  async getAllNotifications(): Promise<any[]> {
    const allNotifications = [];
    const noOfAllNotifications = await this.allNotificationBoxes.count();

    for(let i=0; i< noOfAllNotifications; i++){
      const notification = await this.allNotificationBoxes.get(i).getText();
      allNotifications.push(notification);
    }
     return allNotifications;
  }

  
  async clickTakeoffLink(): Promise<void> {
    await new EventHandler().Click(this.takeoffLink)
  }
  
  async clickSendForQuoteButton(): Promise<void> {
    await new EventHandler().Click(this.sendForQuoteButton);
  }

  async clickViewMissingLaborButton(): Promise<void> {
    await browser.sleep(1500);
    await browser.actions().mouseMove(this.viewMissingLaborButton).perform();
    await new EventHandler().Click(this.viewMissingLaborButton);
  }

  async clickViewMissingPriceButton(): Promise<void> {
    await browser.sleep(1500);
    await browser.actions().mouseMove(this.viewMissingPriceButton).perform();
    await new EventHandler().Click(this.viewMissingPriceButton);
  }

  async clickViewPriceUpdateButton(): Promise<void> {
    await browser.sleep(1500);
    await browser.actions().mouseMove(this.viewPriceUpdateButton).perform();
    await new EventHandler().Click(this.viewPriceUpdateButton);
  }

  async sortSizeColumn(): Promise<void> {
    await browser.actions().keyDown(protractor.Key.SHIFT).perform();
    await browser.actions().mouseMove(this.sizeColumn).perform();
    await new EventHandler().Click(this.sizeColumn);
  }

  async getFooterPriceTotal(): Promise<string> {
    return await this.footerPriceTotal.getText();
  }

  async getFooterLaborTotal(): Promise<string> {
    return await this.footerLaborTotal.getText();
  }
}
