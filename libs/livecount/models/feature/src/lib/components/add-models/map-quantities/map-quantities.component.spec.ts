import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule, DxTagBoxComponent, DxTagBoxModule } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity/add-takeoff-quantity.component';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { getQuantityFields } from '@hcworkspace/livecount/models/data-access';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';

jest.mock('@hcworkspace/livecount/models/data-access', () => ({
  getQuantityFields: jest.fn(),
}));

describe(MapQuantitiesComponent.name, () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>([]);
  const mappedQuantities$ = new BehaviorSubject<QuantityMappingDetail[]>([]);

  const addModelDialogServiceMock = {
    setMappedQuantities: jest.fn(),
    selectedModelProperties$: selectedModelProperties$.asObservable(),
    mappedQuantities$: mappedQuantities$.asObservable(),
  }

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
      providers: [
        provideMockStore(),
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock }
      ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(MapQuantitiesComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize and set quantity properties on ngOnInit', () => {
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      // Arrange
      const selectedModelProperties: PropertyInfo[] = [
        { id: '1', name: 'Property1', setName: 'Set1', type: 'string' },
        { id: '2', name: 'Property2', setName: 'Set2', type: 'number' }
      ];
      const mappedQuantities: QuantityMappingDetail[] = [{ quantityName: MappingQuantities.length, mappingFields: ['field1'] }];
      const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>(selectedModelProperties);
      const mappedQuantities$ = new BehaviorSubject<QuantityMappingDetail[]>(mappedQuantities);
      component.excludedTypes = ['string'];
      jest.spyOn(component, 'configureMappingsAndSelectedQuantityFields');
      addModelDialogService.selectedModelProperties$ = selectedModelProperties$.asObservable();
      addModelDialogService.mappedQuantities$ = mappedQuantities$.asObservable();  
      // Act
      component.ngOnInit();
      fixture.detectChanges();
  
      // Assert
      expect(component.quantityProperties).toEqual([
        { id: '2', name: 'Property2', setName: 'Set2', type: 'number' }
      ]);
      expect(component.configureMappingsAndSelectedQuantityFields).toHaveBeenCalledWith(mappedQuantities);
    });
  });

  it('should emit close event on clicking cancel', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  
  describe('onContinue', () => {
    it('should map quantities and emit continue event', () => {
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      // Arrange
      component.mappedQuantities = {
        Length: ['Field1'],
        Width: ['Field2']
      };
      const expectedMappingDetails: QuantityMappingDetail[] = [
        { quantityName: MappingQuantities.length, mappingFields: ['Field1'] },
        { quantityName: MappingQuantities.width, mappingFields: ['Field2'] }
      ];
      jest.spyOn(component.continue, 'emit');

      // Act
      component.onContinue();

      // Assert
      expect(addModelDialogService.setMappedQuantities).toHaveBeenCalledWith(expectedMappingDetails);
      expect(component.continue.emit).toHaveBeenCalled();
    });

    it('should not include quantities with empty mapping fields', () => {
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      // Arrange
      component.mappedQuantities = {};
      const expectedMappingDetails: QuantityMappingDetail[] = [];
      jest.spyOn(component.continue, 'emit');

      // Act
      component.onContinue();

      // Assert
      expect(addModelDialogService.setMappedQuantities).toHaveBeenCalledWith(expectedMappingDetails);
      expect(component.continue.emit).toHaveBeenCalled();
    });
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

  describe('configureMappingsAndSelectedQuantityFields', () => {
    it('should configure mappings and selected quantity fields', () => {
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      // Arrange
      const quantityMappings: QuantityMappingDetail[] = [
        { quantityName: MappingQuantities.length, mappingFields: ['Length,Other'] },
        { quantityName: MappingQuantities.width, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] }
      ];
      const quantityFields = [
        { id: 'Length', name: 'Length,Other' },
        { id: 'Width', name: 'Width,Construction, Width on side 1,Dimensions' }
      ];
      (getQuantityFields as jest.Mock).mockReturnValue(quantityFields);

      // Act
      component.configureMappingsAndSelectedQuantityFields(quantityMappings);

      // Assert
      expect(component.mappedQuantities).toEqual({
        Length: ['Length,Other'],
        Width: ['Width,Construction','Width on side 1,Dimensions']
      });
      expect(component.selectedQuantityFields).toEqual(quantityFields);
      expect(component.showMessage).toBe(false);
    });

    it('should set showMessage to true if no quantity fields are selected', () => {
      // Arrange
      const quantityMappings: QuantityMappingDetail[] = [];
      const quantityFields = [];
      (getQuantityFields as jest.Mock).mockReturnValue(quantityFields);

      // Act
      component.configureMappingsAndSelectedQuantityFields(quantityMappings);

      // Assert
      expect(component.mappedQuantities).toEqual({});
      expect(component.selectedQuantityFields).toEqual([]);
      expect(component.showMessage).toBe(true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete unsubscribe$ on ngOnDestroy', () => {
      jest.spyOn(component['unsubscribe$'], 'next');
      jest.spyOn(component['unsubscribe$'], 'complete');
  
      component.ngOnDestroy();
  
      expect(component['unsubscribe$'].next).toHaveBeenCalled();
      expect(component['unsubscribe$'].complete).toHaveBeenCalled();
    });
  });
});
