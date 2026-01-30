import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SelectPurchaseListPopupContentComponent } from "./select-purchase-list-popup-content.component"
import { PurchaseList } from "@hcworkspace/sxmobile/projects/model";
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SelectPurchaseListPopupContentComponent', () => {
    let component: SelectPurchaseListPopupContentComponent;
    let fixture: ComponentFixture<SelectPurchaseListPopupContentComponent>;
    let mockPurchaseList: PurchaseList = {
        id: '1',
        name: 'Office Supplies',
        updatedAt: '2024-07-25T10:00:00Z',
        ownerName: 'Alice Johnson',
        itemCount: 15,
        description: 'A collection of office supplies including pens, notepads, and staplers.',
    }

    let mockPurchaseLists = [
        {
            id: '1',
            name: 'Office Supplies',
            updatedAt: '2024-07-25T10:00:00Z',
            ownerName: 'Alice Johnson',
            itemCount: 15,
            description: 'A collection of office supplies including pens, notepads, and staplers.',
        },
        {
            id: '2',
            name: 'Kitchen Appliances',
            updatedAt: '2024-07-25T11:00:00Z',
            ownerName: 'Bob Smith',
            itemCount: 8,
            description: 'Various kitchen appliances like a blender, toaster, and coffee maker.',
        }
    ]

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [SelectPurchaseListPopupContentComponent],
            schemas: [CUSTOM_ELEMENTS_SCHEMA],
            providers: [
              provideZoneChangeDetection()
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(SelectPurchaseListPopupContentComponent);
        component = fixture.componentInstance;
        component.selectedList = mockPurchaseList;
        component.purchaseLists = mockPurchaseLists;
        fixture.detectChanges();
    })

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should select an item and emit the selected item', () => {
        jest.spyOn(component.listSelected, 'emit');

        component.selectItem(mockPurchaseList);

        expect(component.selectedList).toBe(mockPurchaseList);
        expect(component.listSelected.emit).toHaveBeenCalledWith(mockPurchaseList);
    });
});