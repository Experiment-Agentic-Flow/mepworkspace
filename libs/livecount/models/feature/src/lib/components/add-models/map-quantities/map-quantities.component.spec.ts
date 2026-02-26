import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapQuantitiesComponent } from './map-quantities.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  DxScrollViewComponent,
  DxTagBoxComponent,
  DxPopupComponent,
  DxTemplateDirective
} from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity/add-takeoff-quantity.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo, SelectedQuantityFieldMapping, PropertyType } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService, getQuantityFields } from '../../../services/add-model-dialog.service';
import { featureScopeName } from '../../../transloco.scope';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';

describe(MapQuantitiesComponent.name, () => {
  let component: MapQuantitiesComponent;
  let fixture: ComponentFixture<MapQuantitiesComponent>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;

  beforeEach(async () => {
    const addModelDialogServiceMock = {
      setSelectedQuantityFieldMappings: jest.fn(),
      selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      selectedQuantityFieldMappings$: new BehaviorSubject<SelectedQuantityFieldMapping[]>([]),
    };

    await TestBed.configureTestingModule({
      declarations: [
        MapQuantitiesComponent,
        AddTakeoffQuantityComponent,
        MockComponent(DxTagBoxComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(DxPopupComponent),
        MockDirective(DxTemplateDirective),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideMockStore(), { provide: AddModelDialogService, useValue: addModelDialogServiceMock },
        provideZoneChangeDetection()
      ],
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

  it('should initialize description', () => {
    createComponent();
    expect(component.description).toBe(`${featureScopeName}.newModelList.mapQuantities.description`);
  });

  it('should initialize quantityFields from getQuantityFields', () => {
    createComponent();
    expect(component.quantityFields).toEqual(getQuantityFields());
  });

  describe('ngOnInit', () => {
    it('should subscribe to selectedModelProperties$ on ngOnInit', () => {
      createComponent();
      const selectedModelProperties: PropertyInfo[] = [
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: PropertyType.IntValue },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
        { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: PropertyType.StringValue },
      ];
      (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedModelProperties);
  
      component.excludedTypes = [PropertyType.StringValue];
      component.ngOnInit();
  
      expect(component.quantityProperties).toEqual([
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: PropertyType.IntValue },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
      ]);
    });

    it('should subscribe to selectedQuantityFieldMappings$ on ngOnInit', () => {
      createComponent();
      const selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [
        { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
        { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
      ];
      (addModelDialogService.selectedQuantityFieldMappings$ as BehaviorSubject<SelectedQuantityFieldMapping[]>).next(selectedQuantityFieldMappings);
  
      component.ngOnInit();
  
      expect(component.selectedQuantityFieldMappings).toEqual(selectedQuantityFieldMappings);
    });
  });

  it('should emit close event on clicking cancel', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event on clicking continue', () => {
    createComponent();
    component.onContinue();
    expect(component.continue.emit).toHaveBeenCalled();
  });

  it('should return true for showMessage when selectedQuantityFieldMappings is empty', () => {
    createComponent();
    component.selectedQuantityFieldMappings = [];
    expect(component.showMessage).toBe(true);
  });

  it('should return false for showMessage when selectedQuantityFieldMappings is not empty', () => {
    createComponent();
    component.selectedQuantityFieldMappings = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
    ];
    expect(component.showMessage).toBe(false);
  });

  it('should update selectedQuantityFieldMappings on onSelectedQuantityFieldsChanged', () => {
    createComponent();
    const selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ];

    component.onSelectedQuantityFieldsChanged(selectedQuantityFieldMappings);

    expect(component.selectedQuantityFieldMappings).toEqual(selectedQuantityFieldMappings);
    expect(addModelDialogService.setSelectedQuantityFieldMappings).toHaveBeenCalledWith(selectedQuantityFieldMappings);
  });

  it('should delete field from selectedQuantityFieldMappings on deleteField', () => {
    createComponent();
    component.selectedQuantityFieldMappings = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ];

    component.deleteField('length');

    expect(component.selectedQuantityFieldMappings).toEqual([
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ]);
    expect(addModelDialogService.setSelectedQuantityFieldMappings).toHaveBeenCalledWith([
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ]);
  });

  it('should update selectedQuantityFieldMappings on onQuantityMappingsChange', () => {
    createComponent();
    component.selectedQuantityFieldMappings = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ];

    component.onQuantityMappingsChange();

    expect(addModelDialogService.setSelectedQuantityFieldMappings).toHaveBeenCalledWith(component.selectedQuantityFieldMappings);
  });

  it('should remove mappingField from selectedQuantityFieldMappings on onTagRemoval', () => {
    createComponent();
    component.selectedQuantityFieldMappings = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction', 'Width on side 1,Dimensions'] },
    ];

    component.onTagRemoval('Width on side 1,Dimensions', 'width');

    expect(component.selectedQuantityFieldMappings).toEqual([
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: ['Width,Construction'] }
    ]);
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
