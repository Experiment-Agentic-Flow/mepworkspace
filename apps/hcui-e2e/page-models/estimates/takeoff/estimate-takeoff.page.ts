import { browser, by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
import { CommonGridsPage } from "../../common/common-grids.page";
import { SummaryPage } from "../summary/summary.page";
import { TakeoffGridCommonColumns, TakeoffGridSwissColumns, TakeoffGridUKColumns, TakeoffGridUSElectricalColumns, TakeoffGridUSMechanicalColumns } from "./estimate-takeoff-grid.columns";
import { AuditTrailPage } from "./audit-trail/audit-trail.page";

export class TakeoffGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}) {
        super(gridId, columns);
    }
}

export class EstimateTakeoffPage {
    get grid(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridCommonColumns);
    }

    get gridSwiss(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridSwissColumns);
      }
    
      get gridUK(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridUKColumns);
      }
    
      get gridUSElectrical(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridUSElectricalColumns);
      }

      get gridUSMechanical(): TakeoffGrid {
        return new TakeoffGrid('takeoffGrid', TakeoffGridUSMechanicalColumns);
      }

    nextSummaryButton = element(by.id('nextButton'));
    createAndTakeoffSliderPanel = element(by.id('customItemSidePanel'));
    customItemGrid = element(by.id('mepGrid'));
    auditTrailButton = element(by.id('estimateTakeoffAuditTrail'));
    favouritesButton = element(by.id('favoritesTakeoff'));
    customItemButton = element(by.id('estimateTakeoffCustomItem'));
    searchButton = element(by.id('estimateTakeoffSearch'));
    takeoffButton = element(by.id('add-search-item'));

    async clickCustomItemButton(): Promise<void> {
        await new EventHandler().Click(this.customItemButton);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.customItemGrid);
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

    async clickFavouritesButton(): Promise<void> {
        await new EventHandler().Click(this.favouritesButton);
    }

    async clickTakeoffButton(): Promise<void> {
        await new EventHandler().Click(this.takeoffButton);
    }
}