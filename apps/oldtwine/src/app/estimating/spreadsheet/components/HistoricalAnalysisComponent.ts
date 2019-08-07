import { Component, ElementRef, EventEmitter, NgZone, Output, ViewChild } from "@angular/core";

import { IContextPanelChild } from "./ContextPanelComponent"
import { Message, MessageService } from "../../../../common/messaging/MessageService"
import { HistoricalAnalysisMessages, SpreadsheetMessages } from "../Messages"
import { WindowProvider } from "../../../../common/utilities/WindowProvider"
import { FlexChart } from "wijmo/wijmo.chart"

@Component({
    selector: "twine-historicalanalysis",
    templateUrl: "./HistoricalAnalysisComponent.html",
    styleUrls: [
        "./HistoricalAnalysisComponent.css"
    ]
})
export class HistoricalAnalysisComponent implements IContextPanelChild {

    @Output() makeActive = new EventEmitter<IContextPanelChild>();
    @ViewChild("chart", { static: true }) chart: FlexChart;
    @ViewChild("chartTooltip", { static: true }) chartTooltip: ElementRef;

    private _messageService: MessageService;
    private _zone: NgZone;
    private _lastMessage: Message;
    private _item: TempItem;

    // Temp Prototype Data
    private _tempData: TempItem[];

    constructor(messageService: MessageService, zone: NgZone, windowProvider: WindowProvider) {

        this._messageService = messageService;
        this._zone = zone;

        // TEST DATA
        this._tempData = TempData.createItems();

        // Listen for item analysis messages.
        messageService.addHandler(
            HistoricalAnalysisMessages.setTarget,
            message => this.setAnalysisTarget(message));

        if (windowProvider.opener == null) {
            // If this controller is not a popup, the popout version might request
            // the current data target, so we handle that here.
            messageService.addHandler(
                HistoricalAnalysisMessages.refreshTarget,
                message => {
                    if (this._lastMessage != null) {
                        messageService.sendMessage(this._lastMessage);
                    }
                });

        } else {
            // If this controller is in a popout, request a refresh of the target.
            messageService.sendMessage({
                id: "",
                type: HistoricalAnalysisMessages.refreshTarget,
                content: null
            });
        }
    }

    get name(): string {
        return "historicalanalysis";
    }

    get title(): string {
        return "Historical Analysis";
    }

    get headerClass(): string {
        return "ha-contextpanel-header";
    }

    get item(): TempItem {
        return this._item;
    }

    // TODO: This was referenced in the template but not found in the component.
    // Need to figure out what this used to do and if it is still needed.
    get showChartMenu(): boolean {
        return false;
    }

    activate(): void {
        this.chart.invalidate();
    }

    deactivate(): void { }

    private setAnalysisTarget(message: Message): void {

        // What this should do is identify the item being analyzed and
        // then retrieve the appropriate data from the services for display.

        this._lastMessage = message;

        // Here we just throw up some dummy data.
        const itemIndex = Math.round(Math.random() * 10) % this._tempData.length;
        const viewItem = this._tempData[itemIndex];

        // Use some at least a little real data from the message.
        const quantityItem = message.content.item as QuantityItem;
        //TODO we need to come up with a standard way to reprsent the unique key for the estItem
        viewItem.code = quantityItem.code;
        viewItem.description = quantityItem.nameOrDescription;
        viewItem.totalCost = quantityItem.total;
        viewItem.quantity = quantityItem.quantity;
        viewItem.value = message.content.label;
        viewItem.field = message.content.field;
        viewItem.unitPrice = quantityItem.quantity > 0
            ? viewItem.unitPrice = quantityItem.total / quantityItem.quantity
            : viewItem.unitPrice = quantityItem.total;

        // Set it if not done so
        if (viewItem.id == null) {
            viewItem.id = `${quantityItem.id}`;
        }

        this._item = viewItem;

        this.makeActive.emit(this);
    }

    setRecommendedValue(): void {

        this._messageService.sendMessage({
            id: "",
            type: SpreadsheetMessages.changeValue,
            content: {
                typeId: this.item.typeId,
                itemId: this.item.id,
                field: this.item.field,
                value: this.item.recommendation
            }
        });
    }

    mouseOverChartItem: { name: string, value: number };

    mouseMoveOverChart(e): void {
        e.preventDefault();

        // hit test
        const hti = this.chart.hitTest(e.clientX, e.clientY);

        const ctt = this.chartTooltip.nativeElement;

        if (hti && hti.series && hti.distance < 5) {
            const item: { name: string, value: number } = hti.series.collectionView.items[hti.pointIndex];
            if (item && ctt.style.visibility !== "visible") {

                this.mouseOverChartItem = item;

                // move and show tooltip
                ctt.style.visibility = "visible";
                if (hti.pointIndex < (hti.series.collectionView.items.length / 2)) {
                    ctt.style.left = hti.point.x + "px";
                } else {
                    ctt.style.left = (hti.point.x - (ctt.clientWidth * 0.9)) + "px";
                }
                ctt.style.top = (hti.point.y - (ctt.clientHeight / 2)) + "px";
            }
        } else {
            // hide tooltip
            ctt.style.visibility = "collapse";
        }
    }

    // TODO: The template references this method but it was not found in the component.
    // Figure out what this is still needed and what it should do.
    chartMoreClick(): void {

    }

    openProject(name: string): void {

        // TODO: Go to project
        if (name) {
            alert(`TODO: open project with name ${name}`);
        }
    }
}

class TempData {

    static createItems(): TempItem[] {
        const names = ["Layout for Caissons", "Load & Haul To & From Stockpile", "Excavate for Straight Caissons"];
        const temps: TempItem[] = [];

        for (let j = 0; j < names.length; j++) {
            const temp = new TempItem();
            // ITEM INFO section
            temp.description = names[j];
            temp.code = "0080-" + ["L", "M", "N"][j];
            temp.value = "Total Unit Price";
            temp.quantity = 123029.0;
            temp.unitPrice = 143.23;
            temp.totalCost = 12201.56;

            // ANALYSIS section
            temp.totalUnitPriceComparison = { percent: -65, amount: -50.30 };
            temp.materialPriceComparison = { percent: -74, amount: -64.23 };
            temp.laborPriceComparison = { percent: -48, amount: -31.23 };

            // Chart data
            const data: { name: string, value: number }[] = [];
            for (let i = 0; i < 10; i++) {
                data.push({
                    name: i.toString(),
                    value: Math.round(Math.random() * 200)
                });
            }

            // add data array to scope
            temp.history = data;
            const maxItem = data.max((a, b) => a.value > b.value ? 1 : 0);
            temp.historyMax = Math.ceil(maxItem.value);

            // PRICING RECOMMENDATION section
            temp.recommendation = 183.53;

            temps.push(temp);
        }
        return temps;
    }
}

class TempItem {
    id: string;
    typeId: string;
    description: string;
    code: string;
    value: string;
    field: string;
    quantity: number;
    unitPrice: number;
    totalCost: number;
    totalUnitPriceComparison: TempComparison;
    materialPriceComparison: TempComparison;
    laborPriceComparison: TempComparison;
    history: {name: string, value: number}[];
    historyMax: number;
    recommendation: number;
}

class TempComparison {
    percent: number;
    amount: number;
}

// TODO find a better place for this
export class QuantityItem {
    id: number;
    recTypeId: string;
    code: string;
    nameOrDescription: string;
    quantity: number;
    unit: string;
    total: number;
}
