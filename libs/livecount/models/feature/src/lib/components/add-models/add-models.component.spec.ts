import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { MappingQuantities } from '../../assets/default-data/mapping-quantities';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { of } from 'rxjs';
import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties/select-toi-builder-properties.component';
import { MapQuantitiesComponent } from './map-quantities/map-quantities.component';
import { SelectModelPropertiesComponent } from './select-model-properties/select-model-properties.component';

describe(AddModelsComponent.name, () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: ModelsFacade;
  let estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade);
    spyOnAllFunctions(modelsFacade);

    await TestBed.configureTestingModule({
      declarations: [AddModelsComponent, MockComponent(DxPopupComponent), MockComponent(DxScrollViewComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('toggleAddModelModal()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should toggle to show the Add Model modal, if not shown', () => {
      component.isSelectModelModalVisible = false;

      component.toggleAddModelModal();

      expect(component.isSelectModelModalVisible).toBeTrue();
    });

    it('should toggle to hide the Add Model modal, if shown', () => {
      component.isSelectModelModalVisible = true;

      component.toggleAddModelModal();

      expect(component.isSelectModelModalVisible).toBeFalse();
    });
  });

  describe('toggleSelectItemTypesModal()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should toggle to show the Item Type selection step, if not shown', () => {
      component.isSelectItemTypesModalVisible = false;

      component.toggleSelectItemTypesModal();

      expect(component.isSelectItemTypesModalVisible).toBeTrue();
    });

    it('should toggle to hide the Item Type selection step, if shown', () => {
      component.isSelectItemTypesModalVisible = true;

      component.toggleSelectItemTypesModal();

      expect(component.isSelectItemTypesModalVisible).toBeFalse();
    });
  });

  describe('toggleSelectPropertiesModal()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should toggle to show the Properties selection step, if not shown', () => {
      component.isSelectPropertiesModalVisible = false;

      component.toggleSelectPropertiesModal();

      expect(component.isSelectPropertiesModalVisible).toBeTrue();
    });

    it('should toggle to hide the Properties selection step, if shown', () => {
      component.isSelectPropertiesModalVisible = true;

      component.toggleSelectPropertiesModal();

      expect(component.isSelectPropertiesModalVisible).toBeFalse();
    });
  });

  describe('toggleMapQuantitiesModal()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should toggle to show the Properties Mapping step, if not shown', () => {
      component.isMapQuantitiesModalVisible = false;

      component.toggleMapQuantitiesModal();

      expect(component.isMapQuantitiesModalVisible).toBeTrue();
    });

    it('should toggle to hide the Properties Mapping step, if shown', () => {
      component.isMapQuantitiesModalVisible = true;

      component.toggleMapQuantitiesModal();

      expect(component.isMapQuantitiesModalVisible).toBeFalse();
    });
  });

  describe('toggleSelectToiBuilderPropertiesModal()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should toggle to show the TOI Builder step, if not shown', () => {
      component.isSelectToiBuilderPropertiesModalVisible = false;

      component.toggleSelectToiBuilderPropertiesModal();

      expect(component.isSelectToiBuilderPropertiesModalVisible).toBeTrue();
    });

    it('should toggle to hide the TOI Builder step, if shown', () => {
      component.isSelectToiBuilderPropertiesModalVisible = true;

      component.toggleSelectToiBuilderPropertiesModal();

      expect(component.isSelectToiBuilderPropertiesModalVisible).toBeFalse();
    });
  });

  describe('addModels()', () => {
    it('should read the selected file and add model', fakeAsync(() => {
      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [
          Promise.resolve({
            blob: new Blob(['hello world'], { type: 'text/plain' }),
            fileName: 'file_name',
            connectFileId: 'file_Id',
          }),
        ],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      component.addModel(['Class,Tekla Common', 'Weight,Tekla Quantity']);

      flush();
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    }));

    it('should not add model if load file thumbnail from Trimble Connect fails', fakeAsync(() => {
      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [Promise.reject('error')],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      component.addModel([]);

      flush();
      expect(component.close.emit).toHaveBeenCalledTimes(1);
      expect(modelsFacade.addModel).not.toHaveBeenCalled();
    }));
  });

  it('should continue To Add Item Types popup on click of continue button on Add Model popup', () => {
    createComponent();
    component.continueToAddItemTypes({
      allFilesPromises: [],
      selectedEstimateId: 'selected_estimate_Id',
      selectedProjectId: 'selected_project_Id',
      selectedCustomerId: 'customerId',
    });
    expect(component.isSelectModelModalVisible).toBeFalse();
    expect(component.isSelectItemTypesModalVisible).toBeTrue();
  });

  it('should continue to Add properties popup on click of continue button in Add Model Popup', () => {
    createComponent();
    component.continueToAddProperties(['other', 'beam', 'column']);
    component.isSelectItemTypesModalVisible = true;
    component.isSelectPropertiesModalVisible = false;
    component.toggleSelectItemTypesModal();
    expect(component.isSelectItemTypesModalVisible).toBeFalse();
    component.toggleSelectPropertiesModal();
    expect(component.isSelectPropertiesModalVisible).toBeTrue();
    component.selectedItemTypes = ['other', 'beam', 'column'];
  });

  it('should continue to map quantities modal on click of continue button in Add Properites modal', () => {
    createComponent();
    component.isMapQuantitiesModalVisible = false;
    component.continueToMapQuantities([
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
    ]);
    expect(component.isMapQuantitiesModalVisible).toBeTrue();
  });

  it('should continue to TOI builder properties  modal on click of continue button in map quantities modal', () => {
    createComponent();
    const quantityMappings = [{ quantityName: MappingQuantities.width, mappingFields: ['Frame Width,Construction'] }];
    component.isSelectToiBuilderPropertiesModalVisible = false;
    component.isMapQuantitiesModalVisible = true;

    component.continueToAddToiBuilderProperties(quantityMappings);

    expect(component.isMapQuantitiesModalVisible).toBeFalse();
    expect(component.isSelectToiBuilderPropertiesModalVisible).toBeTrue();
    expect(component.mappedQuantities).toEqual(quantityMappings);
  });

  it('should set isMetricJob to true if selectedEstimate is metric type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.MetricScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeTrue();
  });

  it('should set isMetricJob to false if selectedEstimate is not metric type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.UsScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeFalse();
  });

  describe('Back button', () => {
    describe('Visbility', () => {
      beforeEach(() => {
        createComponent();
        component.isSelectModelModalVisible = false;
        component.isSelectItemTypesModalVisible = false;
        fixture.detectChanges();
      });
  
      it('should be shown when model selection and Item Type selection is done', () => {
        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeTruthy();
      });
  
      it('should be hidden when model selection user is on model selection step', () => {
        component.isSelectModelModalVisible = true;
        fixture.detectChanges();
  
        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeFalsy();
      });
  
      it('should be hidden when user is on Item Type selection step', () => {
        component.isSelectItemTypesModalVisible = true;
        fixture.detectChanges();
        
        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeFalsy();
      });
    });
    
    describe('On click (onGoBack())', () => {
      const toiBuilderComponentSpy = jasmine.createSpyObj<SelectToiBuilderPropertiesComponent>(['reset']);
      const quantityMappingComponentSpy = jasmine.createSpyObj<MapQuantitiesComponent>(['reset']);
      const propertiesSelectionComponentSpy = jasmine.createSpyObj<SelectModelPropertiesComponent>(['reset']);
      
      beforeEach(() => {
        createComponent();
        component.isSelectItemTypesModalVisible = false
        component.isSelectPropertiesModalVisible = false
        component.isMapQuantitiesModalVisible = false
        component.isSelectToiBuilderPropertiesModalVisible = false
        component[`toiBuilderComponent`] = toiBuilderComponentSpy;
        component[`quantityMappingComponent`] = quantityMappingComponentSpy;
        component[`propertiesSelectionComponent`] = propertiesSelectionComponentSpy;
        toiBuilderComponentSpy.reset.calls.reset();
        quantityMappingComponentSpy.reset.calls.reset();
        propertiesSelectionComponentSpy.reset.calls.reset();
      });
  
      describe('When current step is Item Type selection', () => {
        beforeEach(() => {
          component.isSelectItemTypesModalVisible = true;
          component.onGoBack();
        });
  
        it('should not do anything', () => {
          expect(toiBuilderComponentSpy.reset).not.toHaveBeenCalled();
          expect(quantityMappingComponentSpy.reset).not.toHaveBeenCalled();
          expect(propertiesSelectionComponentSpy.reset).not.toHaveBeenCalled();
        });
      });
  
      describe('When current step is Select Properties', () => {
        beforeEach(() => {
          component.isSelectPropertiesModalVisible = true;
          component.onGoBack();
        });
  
        it('should reset the Select Properties step and move back to Item Type selection step', () => {
          expect(propertiesSelectionComponentSpy.reset).toHaveBeenCalled();
          expect(component.isSelectPropertiesModalVisible).toBeFalse();
          expect(component.isSelectItemTypesModalVisible).toBeTrue();
          expect(component.selectedProperties).toEqual([]);
        });
      });
  
      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.isMapQuantitiesModalVisible = true;
          component.onGoBack();
        });
  
        it('should reset the Quantity Mappings step and move back to Properties Selection step', () => {
          expect(quantityMappingComponentSpy.reset).toHaveBeenCalled();
          expect(component.isMapQuantitiesModalVisible).toBeFalse();
          expect(component.isSelectPropertiesModalVisible).toBeTrue();
          expect(component.mappedQuantities).toEqual([]);
        });
      });
  
      describe('When current step is TOI Builder', () => {
        beforeEach(() => {
          component.isSelectToiBuilderPropertiesModalVisible = true;
          component.onGoBack();
        });
  
        it('should reset the TOI Builder step and move back to Quantity Mappings step', () => {
          expect(toiBuilderComponentSpy.reset).toHaveBeenCalled();
          expect(component.isSelectToiBuilderPropertiesModalVisible).toBeFalse();
          expect(component.isMapQuantitiesModalVisible).toBeTrue();
          expect(component.selectedToiBuilderProperties).toEqual([]);
        });
      });
    });
  });
});
