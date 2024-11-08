import { TestBed } from '@angular/core/testing';
import { SelectedItemsSignalService } from './selected-items-signal.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('SelectedItemsService', () => {
    let service: SelectedItemsSignalService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [SelectedItemsSignalService]
        });
        service = TestBed.inject(SelectedItemsSignalService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set selected items', () => {
        const items: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem];
        service.setSelectedItems(items);
        expect(service.getSelectedItems()).toEqual(items);
    });

    it('should get selected items', () => {
        const items: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem];
        service.setSelectedItems(items);
        const selectedItems = service.getSelectedItems();
        expect(selectedItems).toEqual(items);
        expect(selectedItems).not.toBe(items); // Ensure a new array is returned
    });

    it('should delete selected items', () => {
        const items: EstimateLineItem[] = [
            { id: '1' } as EstimateLineItem,
            { id: '2' } as EstimateLineItem
        ];
        service.setSelectedItems(items);
        service.deleteSelectedItems(['1']);
        expect(service.getSelectedItems()).toEqual([{ id: '2' } as EstimateLineItem]);
    });
});
