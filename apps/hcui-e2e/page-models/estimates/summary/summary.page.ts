import { browser, by, element, protractor } from 'protractor';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';
import { CommonGridsPage } from '../../common/common-grids.page';

import {
  SummaryGridCommonColumns,
  SummaryGridSwissColumns,
  SummaryGridUKColumns,
  SummaryGridUSElectricalColumns,
} from './summary-grid.columns';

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
  sizeColumn = element(by.id('summaryGrid')).element(by.css("div[class='dx-datagrid-headers']")).all(by.css("tr[class^='dx-row dx-column-lines']")).first().element(by.css('[data-test-header="sizeString"]'));
  takeoffLink = element(by.id('takeoff-link'));
  footerRow = this.summaryGrid.element(by.css('div[class="dx-datagrid-total-footer"]')).element(by.tagName('tbody')).all(by.css('tr[class="dx-row"]')).first();
  footerPriceTotal = this.footerRow.all(by.css('div[class$="overall-total"]')).first();
  footerLaborTotal = this.footerRow.all(by.css('div[class$="overall-total"]')).last();

  async clickTakeoffLink(): Promise<void> {
    await new EventHandler().Click(this.takeoffLink)
  }

  async clickSendForQuoteButton(): Promise<void> {
    await new EventHandler().Click(this.sendForQuoteButton);
  }

  async clickNotificationsToolbarIcon(): Promise<void> {
    await new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.notificationsToolbarIcon, 10000);
    await new EventHandler().Click(this.notificationsToolbarIcon);
  }

  async getAllNotifications(): Promise<any[]> {
    const allNotifications = [];
    const noOfAllNotifications = await this.allNotificationBoxes.count();

    for (let i = 0; i < noOfAllNotifications; i++) {
      const notification = await this.allNotificationBoxes.get(i).getText();
      allNotifications.push(notification);
    }

    return allNotifications;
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
