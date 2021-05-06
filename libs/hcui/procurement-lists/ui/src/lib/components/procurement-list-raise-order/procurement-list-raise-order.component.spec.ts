import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { using } from 'jasmine-test-cases';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';

import { ProcurementListRaiseOrderComponent } from './procurement-list-raise-order.component';

describe('ProcurementListRaiseOrderComponent', () => {
  let component: ProcurementListRaiseOrderComponent;
  let fixture: ComponentFixture<ProcurementListRaiseOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcurementListRaiseOrderComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListRaiseOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      ['ike', { id: '', poNumber: 'Mike' }, true],
      ['aln', { id: '', poNumber: 'Mike' }, false],
      ['mik', { id: '', poNumber: 'Mike' }, true]
    )
    .it(
      'searchPurchaseOrdersFn should match searched name within the existing purchase order',
      (searchTerm, purchaseOrder, isMatched) => {
        const result = component.searchPurchaseOrdersFn(searchTerm, purchaseOrder);

        expect(result).toEqual(isMatched);
      }
    );

  it('onSelectionChanged should set current purchase Order', () => {
    const purchaseOrder: PurchaseOrder = {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    };

    component.onSelectionChanged(purchaseOrder);

    expect(component.currentPurchaseOrder).toEqual(purchaseOrder);
  });

  it('should reset selected purchase order when search term is empty', () => {
    const expectedPurchaseOrderId = '';
    const searchTerm = { term: '' };
    const spyPurchaseOrderChanged = spyOn(component.purchaseOrderChanged, 'emit');

    component.onSearch(searchTerm);

    expect(component.currentPurchaseOrder).toEqual(null);
    expect(spyPurchaseOrderChanged).toHaveBeenCalledWith(expectedPurchaseOrderId);
  });

  it('should not reset selected purchase order when search term is not empty', () => {
    const selectedPurchaseOrder: PurchaseOrder = {
      id: '111',
      poNumber: 'Style Romania',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: null,
      site: null,
    };
    const searchTerm = { term: 'Rom' };
    component.currentPurchaseOrder = selectedPurchaseOrder;

    component.onSearch(searchTerm);

    expect(component.currentPurchaseOrder).toEqual(selectedPurchaseOrder);
  });

  it('onCancelAddItems() should emit an event which indicates closing of the procurement lists dialog', () => {
    spyOn(component.closeDialog, 'emit');
    const contactsPanelComponent = jasmine.createSpyObj('NgSelectComponent', ['handleClearClick']);
    component.purchaseOrderNgSelect = contactsPanelComponent;

    component.onCancelAddItems();

    expect(component.closeDialog.emit).toHaveBeenCalledWith({ dialogVisible: false, openPurchaseorder: false });
  });

  it('onAddItems() should emit an event which indicates closing of the procurement lists dialog', () => {
    spyOn(component.closeDialog, 'emit');

    component.onAddItems();

    expect(component.closeDialog.emit).toHaveBeenCalledWith(false);
  });
});
