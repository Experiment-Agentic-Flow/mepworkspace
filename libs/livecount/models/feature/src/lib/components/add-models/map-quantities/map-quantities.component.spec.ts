import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule, DxTagBoxComponent, DxTagBoxModule } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity/add-takeoff-quantity.component';
import { MockComponent } from 'ng-mocks';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe(MapQuantitiesComponent.name, () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MapQuantitiesComponent,
        AddTakeoffQuantityComponent,
        MockComponent(DxTagBoxComponent)
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
        DxTagBoxModule
      ],
      providers: [provideMockStore()],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MapQuantitiesComponent);
    component = fixture.componentInstance;
    component.selectedProperties = [
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
      { id: 'Width on side 1,Dimensions', name: 'Width on side 1', setName: 'Dimensions', type: 'lengthMeasure' }
    ];
    component.ngOnChanges();
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.quantityProperties).toEqual([{ id: 'Width on side 1,Dimensions', name: 'Width on side 1', setName: 'Dimensions', type: 'lengthMeasure' }]);
  });

  it('should emit close event on clicking cancel', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event on clicking continue', () => {
    createComponent();
    component.mappedQuantities = {
      [MappingQuantities.length]: ['Length,Other'],
      [MappingQuantities.width]: ['Width,Construction', 'Width on side 1,Dimensions'],
      [MappingQuantities.height]: []
    };
    component.onContinue();
    expect(component.continue.emit).toHaveBeenCalledWith([
      { quantityName: MappingQuantities.length, mappingFields: ['Length,Other'] },
      { quantityName: MappingQuantities.width, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] }
    ]);
  });

  it('should delete quantity field', () => {
    createComponent();
    component.selectedQuantityFields = [
      { id: 'length', name: 'Length' }
    ];
    component.mappedQuantities = {
      length: ['Length,Other']
    }
    component.deleteField(component.selectedQuantityFields[0].id);
    expect(component.selectedQuantityFields).toEqual([]);
    expect(component.mappedQuantities).toEqual({});
    expect(component.showMessage).toBeTrue();
  });

  it('should add quantity fields', () => {
    createComponent();
    component.mappedQuantities = {
      length: ['Length,Other'],
      width: ['Width,Construction', 'Width on side 1,Dimensions'],
      height: []
    }
    const selectedFields = [
      { id: 'length', name: 'Length' },
      { id: 'width', name: 'Width' }
    ];
    component.addQuantityFields(selectedFields);
    expect(component.selectedQuantityFields).toEqual(selectedFields);
    expect(component.mappedQuantities).toEqual({
      length: ['Length,Other'],
      width: ['Width,Construction', 'Width on side 1,Dimensions']
    })
    expect(component.showMessage).toBeFalse();
  });

  it('should remove a tag from the specified quantity field', () => {
    createComponent();
    component.mappedQuantities = {
      length: ['Length,Other'],
      width: ['Width,Construction', 'Width on side 1,Dimensions']
    }
    component.onTagRemoval('Width on side 1,Dimensions', 'width');
    expect(component.mappedQuantities).toEqual(
      {
        length: ['Length,Other'],
        width: ['Width,Construction']
      }
    );
  });

  describe('reconcileSelectedProperties', () => {
    it('should remove the non selected properties from mappedQuantities', () => {
      createComponent();
      component.mappedQuantities = {
        length: ['Length,Other'],
        width: ['Width,Construction', 'Width on side 1,Dimensions']
      }
      component.quantityProperties = [
        { id: 'Width on side 1,Dimensions', name: 'Width on side 1', setName: 'Dimensions', type: 'lengthMeasure' }
      ];

      component.reconcileSelectedProperties();

      expect(component.mappedQuantities).toEqual({ length: [], width: ['Width on side 1,Dimensions'] });
    });
  });
});
