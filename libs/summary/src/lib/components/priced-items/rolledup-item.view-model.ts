import { PricedItem } from "../../models/priced-item.model";

export class RolledUpItemViewModel {

    material;
    materialImage;
    itemDescription;
    itemType;
    size;
    manufacturer;
    price;
    laborFactor;
    _laborHours;
    _discountMultiplier;
    _netPrice;
    
    private pricedItems: PricedItem[] = [];

    constructor(
        private updateDiscountMultiplier: (id: string[], multiplier: number) => void,
        private updateNetPrice: (id: string[], netPrice: number) => void,
        private updateLaborHours: (id: string[], labourHours: number) => void) {
    }

    addItem(item: PricedItem) {

        if (this.pricedItems.length === 0) {
            this.material = item.material;
            this.materialImage = item.materialImage;
            this.itemType = item.itemType;
            this.itemDescription = item.itemDescription;
            this.size = item.size;
            this.manufacturer = item.manufacturer;
            this.price = item.price;
            this.laborFactor = item.laborFactor;
            this._laborHours = item.laborHours;
            this._discountMultiplier = item.discountMultiplier;
            this._netPrice = item.netPrice;
        }

        this.pricedItems.push(item);
    }

    get id() {
        return this.pricedItems.map(x => x.id).join();
    }

    get drawingName() {
        return this.pricedItems.some(x => x.drawingName !== this.pricedItems[0].drawingName) ? '' : this.pricedItems[0].drawingName;
    }

    get system() {
        return this.pricedItems.some(x => x.system !== this.pricedItems[0].system) ? '' : this.pricedItems[0].system;
    }

    get quantity() {
        return this.pricedItems.reduce((a, b) => a + b.quantity, 0)
    }

    get laborHours() {
        return this._laborHours;
    }
    set laborHours(value) {
        this.updateLaborHours(this.pricedItems.map((item) => item.id), value);
    }

    get discountMultiplier() {
        return this._discountMultiplier;
    }
    set discountMultiplier(value) {
        this.updateDiscountMultiplier(this.pricedItems.map((item) => item.id), value);
    }
    get netPrice() {
        return this._netPrice;
    }
    set netPrice(value) {
        this.updateNetPrice(this.pricedItems.map((item) => item.id), value);
    }

    get totalPrice() { return this.quantity * this.netPrice }
    get totalLabor() { return this.laborHours * this.laborFactor * this.quantity; }

    get sortableSize() {
        return this.parseImperial(this.size);
    }

    private parseImperial(value: string): number {
        const measurements = value.match(/[\d'"\/\-\.]+/);
        if(!measurements || measurements.length === 0) { return NaN; } 

        if(measurements[0].includes('-')) {
            const parts = measurements[0].split('-');
            return this.parseImperial(parts[0]) + this.parseImperial(parts[1]);
        }

        if(measurements[0].includes('/')) {
            const parts = measurements[0].split('/');
            return Number.parseInt(parts[0])/Number.parseInt(parts[1]);
        }

        return Number.parseFloat(measurements[0]);
    }
}