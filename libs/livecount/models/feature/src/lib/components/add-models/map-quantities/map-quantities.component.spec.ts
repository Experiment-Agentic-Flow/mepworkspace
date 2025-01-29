import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import {
  DxPopupModule,
  DxScrollViewComponent,
  DxScrollViewModule,
  DxTagBoxComponent,
  DxTagBoxModule,
  DxTemplateModule,
} from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity/add-takeoff-quantity.component';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';

describe(MapQuantitiesComponent.name, () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;

  beforeEach(async () => {
    const addModelDialogServiceMock = {
      setMappedQuantities: jest.fn(),
      selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      mappedQuantities$: new BehaviorSubject<QuantityMappingDetail[]>([]),
    };

    await TestBed.configureTestingModule({
      declarations: [
        MapQuantitiesComponent,
        AddTakeoffQuantityComponent,
        MockComponent(DxTagBoxComponent),
        MockComponent(DxScrollViewComponent),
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
        DxTagBoxModule,
        DxScrollViewModule,
        DxTemplateModule,
      ],
      providers: [provideMockStore(), { provide: AddModelDialogService, useValue: addModelDialogServiceMock }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
      // Arrange
      createComponent();

      const selectedModelProperties: PropertyInfo[] = [
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
        {
          id: 'Assembly Code,Identity Data',
          name: 'Assembly Code',
          setName: 'Identity Data',
          type: 'string',
        },
      ];
      const quantityMappings: QuantityMappingDetail[] = [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ];
      (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedModelProperties);
      (addModelDialogService.mappedQuantities$ as BehaviorSubject<QuantityMappingDetail[]>).next(quantityMappings);

      component.excludedTypes = ['string'];
      jest.spyOn(component, 'configureMappingsAndSelectedQuantityFields');

      // Act
      component.ngOnInit();

      // Assert
      expect(component.configureMappingsAndSelectedQuantityFields).toHaveBeenCalledWith(quantityMappings);
      expect(component.quantityProperties).toEqual([
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
      ]);
      expect(component.selectedQuantityFields).toEqual([
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' },
      ]);
      expect(component.mappedQuantities).toEqual({
        length: ['Length,Other'],
        width: ['Width,Other'],
      });
      expect(component.showMessage).toBeFalse();
    });
  });

  it('should emit close event on clicking cancel', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  describe('onContinue', () => {
    it('should map quantities and emit continue event', () => {
      createComponent();
      // Arrange
      component.mappedQuantities = {
        length: ['Length,Other'],
        width: ['Width,Other'],
      };
      const quantityMappingDetails: QuantityMappingDetail[] = [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ];
      jest.spyOn(component.continue, 'emit');

      // Act
      component.onContinue();

      // Assert
      expect(addModelDialogService.setMappedQuantities).toHaveBeenCalledWith(quantityMappingDetails);
      expect(component.continue.emit).toHaveBeenCalled();
    });

    it('should not include quantities with empty mapping fields', () => {
      // Arrange
      createComponent();
      component.mappedQuantities = {};
      const quantityMappingDetails: QuantityMappingDetail[] = [];
      jest.spyOn(component.continue, 'emit');

      // Act
      component.onContinue();

      // Assert
      expect(addModelDialogService.setMappedQuantities).toHaveBeenCalledWith(quantityMappingDetails);
      expect(component.continue.emit).toHaveBeenCalled();
    });
  });

  it('should delete quantity field', () => {
    createComponent();
    component.selectedQuantityFields = [{ id: 'length', name: 'Length' }];
    component.mappedQuantities = {
      length: ['Length,Other'],
    };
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
      height: [],
    };
    const selectedFields = [
      { id: 'length', name: 'Length' },
      { id: 'width', name: 'Width' },
    ];
    component.addQuantityFields(selectedFields);
    expect(component.selectedQuantityFields).toEqual(selectedFields);
    expect(component.mappedQuantities).toEqual({
      length: ['Length,Other'],
      width: ['Width,Construction', 'Width on side 1,Dimensions'],
    });
    expect(component.showMessage).toBeFalse();
  });

  it('should remove a tag from the specified quantity field', () => {
    createComponent();
    component.mappedQuantities = {
      length: ['Length,Other'],
      width: ['Width,Construction', 'Width on side 1,Dimensions'],
    };
    component.onTagRemoval('Width on side 1,Dimensions', 'width');
    expect(component.mappedQuantities).toEqual({
      length: ['Length,Other'],
      width: ['Width,Construction'],
    });
  });

  describe('reconcileSelectedProperties', () => {
    it('should remove the non selected properties from mappedQuantities', () => {
      createComponent();
      component.mappedQuantities = {
        length: ['Length, Other'],
        width: ['Width, Construction', 'Width on side 1,Dimensions'],
      };
      component.quantityProperties = [
        { id: 'Width on side 1,Dimensions', name: 'Width on side 1', setName: 'Dimensions', type: 'lengthMeasure' },
      ];

      component.reconcileSelectedProperties();

      expect(component.mappedQuantities).toEqual(
        { length: [], width: ['Width on side 1,Dimensions'] },
      );
    });
  });

  describe('configureMappingsAndSelectedQuantityFields', () => {
    it('should configure mappings and selected quantity fields', () => {
      // Arrange
      const quantityMappings: QuantityMappingDetail[] = [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
      ];
      component.quantityFields = [
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' },
        { id: 'height', name: 'Height' },
      ];

      // Act
      component.configureMappingsAndSelectedQuantityFields(quantityMappings);

      // Assert
      expect(component.mappedQuantities).toEqual({
        length: ['Length,Other'],
        width: ['Width,Construction', 'Width on side 1,Dimensions'],
      });
      expect(component.selectedQuantityFields).toEqual([
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' },
      ]);
      expect(component.showMessage).toBe(false);
    });

    it('should set showMessage to true if no quantity fields are selected', () => {
      // Arrange
      const quantityMappings: QuantityMappingDetail[] = [];
      component.quantityFields = [];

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
