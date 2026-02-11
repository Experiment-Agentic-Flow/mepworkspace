import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplierNamePopupComponent } from './supplier-name-popup.component';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';

const mockSuppliers = {
  items: [
    { id: 1, name: 'Supplier A' },
    { id: 2, name: 'Supplier B' },
  ],
};

describe('SupplierNamePopupComponent', () => {
  let component: SupplierNamePopupComponent;
  let fixture: ComponentFixture<SupplierNamePopupComponent>;
  let uploadsFacade: any;

  beforeEach(async () => {
    uploadsFacade = {
      catalogSuppliers$: of(mockSuppliers),
      getGridDataSource: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SupplierNamePopupComponent, CommonModule, DxPopupModule, DxSelectBoxModule, DxButtonModule],
      providers: [{ provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierNamePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load suppliers on init', () => {
    expect(component.catalogSuppliers.length).toBe(2);
    expect(component.catalogSuppliers[0].name).toBe('Supplier A');
  });

  it('should emit proceed with selectedSupplierId on applySupplierName', () => {
    const spy = jest.spyOn(component.proceed, 'emit');
    component.selectedSupplierId = '2';
    component.applySupplierName();
    expect(spy).toHaveBeenCalledWith('2');
    expect(component.selectedSupplierId).toBeNull();
  });

  it('should reset selectedSupplierId and emit closePopup on close', () => {
    const spy = jest.spyOn(component.closePopup, 'emit');
    component.selectedSupplierId = '1';
    component.close();
    expect(component.selectedSupplierId).toBeNull();
    expect(spy).toHaveBeenCalled();
  });
});
