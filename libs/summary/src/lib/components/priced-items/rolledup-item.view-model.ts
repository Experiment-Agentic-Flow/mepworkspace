import { PricedItemViewModel } from "../../models/priced-item.view-model";
import { ItemsFromTakeoffComponent } from "../items-from-takeoff/items-from-takeoff.component";
import { PricedItem } from "../../models/priced-item.model";

export class RolledUpItemViewModel {

    private pricedItems: PricedItem[] = []
    constructor(
        private updateDiscountMultiplier: (id: string, multiplier: number) => void,
        private updateNetPrice: (id: string, netPrice: number) => void,
        private updateLaborHours: (id: string, labourHours: number) => void) {
    }

    addItem(item: PricedItem) {
        this.pricedItems.push(item);
    }

    get id() {
        return this.pricedItems.map(x => x.id).join();
    }

    get drawingName() {
        return this.pricedItems[0].drawingName;
    }

    get system() {
        return this.pricedItems[0].system;
    }

    get material() {
        return this.pricedItems[0].material;
    }

    get itemType() {
        return this.pricedItems[0].itemType;
    }

    get itemDescription() {
        return this.pricedItems[0].itemDescription;
    }

    get size() {
        return this.pricedItems[0].size;
    }

    get manufacturer() {
        return "Manufacturer";
    }

    get quantity() {
        return this.pricedItems.reduce((a, b) => a + b.quantity, 0)
    }

    get price() {
        return this.pricedItems[0].price;
    }

    get laborFactor() {
        return this.pricedItems[0].laborFactor;
    }

    get discountMultiplier() {
        return this.pricedItems[0].discountMultiplier;
    }
    set discountMultiplier(value) {
        this.pricedItems.forEach((item) => this.updateDiscountMultiplier(item.id, value))
    }

    get netPrice() {
        return this.pricedItems[0].discountMultiplier * this.pricedItems[0].price;
    }
    set netPrice(value) {
        this.pricedItems.forEach((item) => this.updateNetPrice(item.id, value));
    }

    get laborHours() {
        return this.pricedItems[0].laborHours;
    }
    set laborHours(value) {
        this.pricedItems.forEach((item) => this.updateLaborHours(item.id, value))
    }

    get totalPrice() { return this.quantity * this.netPrice }
    get totalLabor() { return this.laborHours * this.laborFactor * this.quantity; }
}