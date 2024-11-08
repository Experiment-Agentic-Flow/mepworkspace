import { Injectable, signal } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
    providedIn: "root",
})
export class SelectedItemsSignalService {

    private selectedItemsSignal = signal<EstimateLineItem[]>([]);

    setSelectedItems(newItems: EstimateLineItem[]) {
        this.selectedItemsSignal.set(newItems);
    }

    getSelectedItems(): EstimateLineItem[] {
        const items = this.selectedItemsSignal().map((item) => ({ ...item }));
        return items;
    }

    deleteSelectedItems(deleteItemIds: string[]) {
        this.selectedItemsSignal.update((items) => items.filter((item) => !deleteItemIds.includes(item.id)));
    }

}