import { browser, by } from 'protractor';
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
  notificationsToolbarIcon = browser.element(by.id('summaryNoticationsToolbarItem'));
  allNotificationBoxes = browser.element(by.tagName('mep-summary-notifications')).all(by.tagName('mep-notification-box'));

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
}
