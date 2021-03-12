import { by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
import { CommonGridsPage } from "../../common/common-grids.page";
import { SummaryPage } from "../summary/summary.page";
import { TakeoffGridCommonColumns } from "./estimate-takeoff-grid.columns";

export class TakeoffGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
      super(gridId, columns);
    }
  }
export class EstimateTakeoffPage {
    get grid(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridCommonColumns);
    }

    takeoffCustomItemButton = element(by.id('estimateTakeoffCustomItem'));
    takeoffSearchButton = element(by.id('estimateTakeoffSearch'));
    nextSummaryButton = element(by.id('nextButton'));
    createAndTakeoffSliderPanel = element(by.id('customItemSidePanel'));
    customItemGrid = element(by.id('mepGrid'));

    async clickTakeoffCustomItemButton(): Promise<void> {
        await new EventHandler().Click(this.takeoffCustomItemButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.customItemGrid);
    }

    async clickTakeoffSearchButton(): Promise<void> {
        await new EventHandler().Click(this.takeoffSearchButton);
    }

    async clickNextSummaryButton(): Promise<void> {
        await new EventHandler().Click(this.nextSummaryButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(new SummaryPage().grid.getAllDataRowsInGrid().first(),10000);
    }
}