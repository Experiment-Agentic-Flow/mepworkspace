import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity/add-takeoff-quantity.component';

describe('MapQuantitiesComponent', () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MapQuantitiesComponent, AddTakeoffQuantityComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      providers: [provideMockStore()],
    }).compileComponents();

    fixture = TestBed.createComponent(MapQuantitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MapQuantitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
    spyOn(component.continue, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should emit close event on clicking cancel', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event on clicking continue', () => {
    createComponent();
    component.onContinue();
    expect(component.continue.emit).toHaveBeenCalledWith();
  });

  it('should delete quantity field', () => {
    createComponent();
    const quantityField = { id: '1', name: 'quantityField1' };
    component.selectedQuantityFields = [quantityField];
    component.deleteField(quantityField, {});
    expect(component.selectedQuantityFields).toEqual([]);
    expect(component.showMessage).toBeTrue();
  });

  it('should add quantity fields', () => {
    createComponent();
    const selectedFields = [{ id: '1', name: 'quantityField1' }];
    component.addQuantityFields(selectedFields);
    expect(component.selectedQuantityFields).toEqual(selectedFields);
    expect(component.showMessage).toBeFalse();
  });
});
