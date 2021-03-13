import { browser, by } from 'protractor';
import { EventHandler } from '../../../common/handlers/event-handler';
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

  async clickSendForQuoteButton(): Promise<void> {
    await new EventHandler().Click(this.sendForQuoteButton);
  }
}
