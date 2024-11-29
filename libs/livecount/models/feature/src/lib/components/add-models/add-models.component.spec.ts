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
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { SelectModelPropertiesGridComponent } from './select-model-properties-grid/select-model-properties-grid.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe(AddModelsComponent.name, () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: ModelsFacade;
  let estimatesApiStub = MockService(EstimatesApi);
  let featureFlagsApi: FeatureFlagsApi;
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade);
    spyOnAllFunctions(modelsFacade);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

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
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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

  describe('Add Model Template Dropdown', () => {
    const isTemplateFlagEnabledSignal = signal(false);

    beforeEach(() => {
      featureFlagsApi.getFlagStatus = () => isTemplateFlagEnabledSignal;
      createComponent();
      component.currentStep = AddModelSteps.PropertiesSelection;
    });
  
    it('should display the template dropdown if the getFlagStatus returns true', () => {
       isTemplateFlagEnabledSignal.set(true);

       fixture.detectChanges();

       const templateDropdown = fixture.debugElement.nativeElement.querySelector('.add-model-template-dropdown');
       expect(component.isTemplateFlagEnabled()).toBeTruthy();
       expect(templateDropdown).not.toBeNull();

   })

    it('should NOT display the template dropdown if the getFlagStatus returns false', () => {
       isTemplateFlagEnabledSignal.set(false);
       
       fixture.detectChanges();

      const templateDropdown = fixture.debugElement.nativeElement.querySelector('.add-model-template-dropdown');
      expect(component.isTemplateFlagEnabled()).toBeFalsy();
      expect(templateDropdown).toBeNull();
   })
  })

  it('should continue To Add Item Types popup on click of continue button on Add Model popup', () => {
    createComponent();
    component.currentStep = AddModelSteps.ModelSelection;

    component.continueToAddItemTypes({
      allFilesPromises: [],
      selectedEstimateId: 'selected_estimate_Id',
      selectedProjectId: 'selected_project_Id',
      selectedCustomerId: 'customerId',
    });
    
    expect(component.currentStep as AddModelSteps).toBe(AddModelSteps.ItemTypeSelection);
  });

  it('should continue to Add properties popup on click of continue button in Add Model Popup', () => {
    createComponent();
    component.currentStep = AddModelSteps.ItemTypeSelection;

    component.continueToAddProperties(['other', 'beam', 'column']);

    expect(component.currentStep as AddModelSteps).toBe(AddModelSteps.PropertiesSelection);
    expect(component.selectedItemTypes).toEqual(['other', 'beam', 'column']);
  });

  it('should continue to map quantities modal on click of continue button in Add Properites modal', () => {
    createComponent();
    component.currentStep = AddModelSteps.PropertiesSelection;

    component.continueToMapQuantities([
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
    ]);

    expect(component.currentStep as AddModelSteps).toBe(AddModelSteps.QuantityMappings);
  });

  it('should continue to TOI builder properties  modal on click of continue button in map quantities modal', () => {
    createComponent();
    const quantityMappings = [{ quantityName: MappingQuantities.width, mappingFields: ['Frame Width,Construction'] }];
    component.currentStep = AddModelSteps.QuantityMappings;

    component.continueToAddToiBuilderProperties(quantityMappings);

    expect(component.currentStep as AddModelSteps).toBe(AddModelSteps.TOIBuilder);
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
      });
  
      it('should be shown when current step is properties selection', () => {
        component.currentStep = AddModelSteps.PropertiesSelection;
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeTruthy();
      });

      it('should be shown when current step is Quantity Mappings', () => {
        component.currentStep = AddModelSteps.QuantityMappings;
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeTruthy();
      });

      it('should be shown when current step is TOI Builder', () => {
        component.currentStep = AddModelSteps.TOIBuilder;
        fixture.detectChanges();

        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeTruthy();
      });
  
      it('should be hidden when model selection user is on model selection step', () => {
        component.currentStep = AddModelSteps.ModelSelection;
        fixture.detectChanges();
  
        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeFalsy();
      });
  
      it('should be hidden when user is on Item Type selection step', () => {
        component.currentStep = AddModelSteps.ItemTypeSelection;
        fixture.detectChanges();
        
        const button = fixture.debugElement.nativeElement.querySelector('#go-back');
        expect(button).toBeFalsy();
      });
    });
    
    describe('On click (moveToPreviousStep())', () => {
      const toiBuilderComponentSpy = jasmine.createSpyObj<SelectToiBuilderPropertiesComponent>(['reset']);
      const quantityMappingComponentSpy = jasmine.createSpyObj<MapQuantitiesComponent>(['reset']);
      const propertiesSelectionComponentSpy = jasmine.createSpyObj<SelectModelPropertiesGridComponent>(['reset']);
      
      beforeEach(() => {
        createComponent();
        component[`toiBuilderComponent`] = toiBuilderComponentSpy;
        component[`quantityMappingComponent`] = quantityMappingComponentSpy;
        component[`propertiesSelectionComponent`] = propertiesSelectionComponentSpy;
        toiBuilderComponentSpy.reset.calls.reset();
        quantityMappingComponentSpy.reset.calls.reset();
        propertiesSelectionComponentSpy.reset.calls.reset();
      });
  
      describe('When current step is Item Type selection', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.ItemTypeSelection;
          component.moveToPreviousStep();
        });
  
        it('should not do anything', () => {
          expect(toiBuilderComponentSpy.reset).not.toHaveBeenCalled();
          expect(quantityMappingComponentSpy.reset).not.toHaveBeenCalled();
          expect(propertiesSelectionComponentSpy.reset).not.toHaveBeenCalled();
        });
      });
  
      describe('When current step is Select Properties', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.PropertiesSelection;
          component.selectedProperties = [{ id: 'id', name: 'name', setName: 'setName', type: 'type' }];
          component.moveToPreviousStep();
        });
  
        it('should reset the Select Properties step and move back to Item Type selection step', () => {
          expect(propertiesSelectionComponentSpy.reset).toHaveBeenCalled();
          expect(component.currentStep).toBe(AddModelSteps.ItemTypeSelection);
          expect(component.selectedProperties).toEqual([]);
        });
      });
  
      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.QuantityMappings;
          component.mappedQuantities = [{ mappingFields: ['1', '2'], quantityName: {  } as any }];
          component.moveToPreviousStep();
        });
  
        it('should reset the Quantity Mappings step and move back to Properties Selection step', () => {
          expect(quantityMappingComponentSpy.reset).toHaveBeenCalled();
          expect(component.currentStep).toBe(AddModelSteps.PropertiesSelection);
          expect(component.mappedQuantities).toEqual([]);
        });
      });
  
      describe('When current step is TOI Builder', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.TOIBuilder;
          component.selectedToiBuilderProperties = ['1', '2'];
          component.moveToPreviousStep();
        });
  
        it('should reset the TOI Builder step and move back to Quantity Mappings step', () => {
          expect(toiBuilderComponentSpy.reset).toHaveBeenCalled();
          expect(component.currentStep).toBe(AddModelSteps.QuantityMappings);
          expect(component.selectedToiBuilderProperties).toEqual([]);
        });
      });
    });
  });
});
