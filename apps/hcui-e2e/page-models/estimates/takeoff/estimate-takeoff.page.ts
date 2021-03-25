import { browser, by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
import { CommonGridsPage } from "../../common/common-grids.page";
import { SummaryPage } from "../summary/summary.page";
import { AuditTrailPage } from "./audit-trail/audit-trail.page";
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

    customItemButton = element(by.id('estimateTakeoffCustomItem'));
    nextSummaryButton = element(by.id('nextButton'));
    searchButton = element(by.id('estimateTakeoffSearch'));
    takeoffButton = element(by.id('add-search-item'));
    auditTrailButton = element(by.id('estimateTakeoffAuditTrail'));

    async clickCustomItemButton(): Promise<void> {
        await new EventHandler().Click(this.customItemButton);
    }

    async clickAuditTrailButton(): Promise<void> {
        await new EventHandler().Click(this.auditTrailButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(new AuditTrailPage().grid.getAllDataRowsInGrid().first(), 10000);
    }

    async clickNextSummaryButton(): Promise<void> {
        await new EventHandler().Click(this.nextSummaryButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(new SummaryPage().grid.getAllDataRowsInGrid().first(), 10000);
    }

    async clickSearchButton(): Promise<void> {
        await new EventHandler().Click(this.searchButton);
    }

    async clickTakeoffButton(): Promise<void> {
        await new EventHandler().Click(this.takeoffButton);
    }
}