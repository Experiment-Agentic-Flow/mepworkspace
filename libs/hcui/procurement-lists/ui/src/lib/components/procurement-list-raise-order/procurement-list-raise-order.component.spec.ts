import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { using } from 'jasmine-test-cases';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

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
      ['mik', { id: '', poNumber: 'Mike' }, true],
      ['xyz', { id: '', poNumber: 'Mike' }, false]
    )
    .it(
      'searchPurchaseOrdersFn should match searched name within the existing purchase order',
      (searchTerm, purchaseOrder, isMatched) => {
        const result = component.searchPurchaseOrdersFn(searchTerm, purchaseOrder);

        expect(result).toEqual(isMatched);
      }
    );

  it('onSelectionChanged should emit selected purchase Order', () => {
    const purcheseOrder = {
      id: '123',
      poNumber: 'Mike',
      status: 'Ralph',
      description: 'mike.ralph@trimble.com Trimble',
    };
    const spyPurchaseOrderChanged = spyOn(component.purchaseOrderChanged, 'emit');

    component.onSelectionChanged(purcheseOrder);

    expect(spyPurchaseOrderChanged).toHaveBeenCalledWith(purcheseOrder.id);

    expect(component.currentPurchaseOrder).toEqual(purcheseOrder);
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
    const selectedPurchaseOrder = { id: 'RO', poNumber: 'Style Romania' };
    const searchTerm = { term: 'Rom' };
    component.currentPurchaseOrder = selectedPurchaseOrder;

    component.onSearch(searchTerm);

    expect(component.currentPurchaseOrder).toEqual(selectedPurchaseOrder);
  });

  it('onCancelAddItems() should emit an event which indicates closing of the procurement lists dialog', () => {
    spyOn(component.closeDialog, 'emit');

    component.onCancelAddItems();

    expect(component.closeDialog.emit).toHaveBeenCalledWith(false);
  });

  it('onAddItems() should emit an event which indicates closing of the procurement lists dialog', () => {
    spyOn(component.closeDialog, 'emit');

    component.onAddItems();

    expect(component.closeDialog.emit).toHaveBeenCalledWith(false);
  });
});
