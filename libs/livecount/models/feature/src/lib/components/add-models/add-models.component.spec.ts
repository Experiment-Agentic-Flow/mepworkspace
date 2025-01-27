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
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CUSTOM_ELEMENTS_SCHEMA, signal, WritableSignal } from '@angular/core';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlags } from '../../../../../models-flags';

describe(AddModelsComponent.name, () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let estimatesApiStub = MockService(EstimatesApi);
  let featureFlagSignalMock: WritableSignal<boolean>;
  let featureFlagsApi: FeatureFlagsApi;
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);
  const dialogServiceStub = <Partial<DialogService>>{
    open: (): Partial<DialogRef> => {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);
    modelsFacade.templates$ = of([]);
    featureFlagSignalMock = signal(false);
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => featureFlagSignalMock,
    });

    await TestBed.configureTestingModule({
      declarations: [
        AddModelsComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(SaveTemplateComponent),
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
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DialogService, useValue: dialogServiceStub }
      ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
  
  describe('addModel()', () => {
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

    it('should not add model if load file thumbnail from Trimble Connect fails', async () => {
      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [Promise.reject('error')],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      await component.addModel([]);
      
      expect(component.close.emit).toHaveBeenCalledTimes(1);
      expect(modelsFacade.addModel).not.toHaveBeenCalled();
    });
  });

  describe('Save Template Dialog', () => {
    let dialogSpy: jest.SpyInstance;
    let processModelSpy: jest.SpyInstance;
    beforeEach(() => {
      dialogSpy = jest.spyOn(dialogServiceStub, 'open').mockReturnValue({
        afterClosed$: of(undefined),
      } as DialogRef);

      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      processModelSpy = jest.spyOn(component, 'processModel');
    });

    describe(`When the feature flag ${FeatureFlags.LC_AddModelTemplate} is disabled`, () => {
      beforeEach(() => {
        featureFlagSignalMock.set(false);
      });

      it(`should NOT be shown when add model is clicked`,  async () => {
        await component.addModel(['Assembly Code,Identity Data']);
  
        expect(dialogSpy).not.toHaveBeenCalled();
      });
    });

    describe(`When the feature flag ${FeatureFlags.LC_AddModelTemplate} is enabled`, () => {
      beforeEach(() => {
        featureFlagSignalMock.set(true);
      });

      it(`should not be shown when add model is clicked and template is loaded`,  async () => {
        component.selectedTemplate = "12345";
        await component.addModel(['Assembly Code,Identity Data']);
  
        expect(dialogSpy).not.toHaveBeenCalled();
      });

      it(`should be shown when add model is clicked and no template is loaded`,  async () => {
        component.selectedTemplate = "";
        await component.addModel(['Assembly Code,Identity Data']);
  
        expect(dialogSpy).toHaveBeenCalledWith(SaveTemplateComponent, { width: '550px' });
      });
  
      describe('when "Save Template" button is clicked (indicates a truthy value being returned from prompt)', () => {
        const templateName = 'templateName';
        beforeEach(() => {
          dialogSpy.mockReturnValue({ afterClosed$: of(templateName) } as DialogRef);
          component.selectedItemTypes = ['wall'];
          component.selectedProperties = [
            {
              id: 'Assembly Code,Identity Data',
              name: 'Assembly Code',
              setName: 'Identity Data',
              type: 'string',
            },
            {
              id: 'NetSurfaceArea,Trimble Connect Quantity Data',
              name: 'NetSurfaceArea',
              setName: 'Trimble Connect Quantity Data',
              type: 'areaMeasure',
            },
            {
              id: 'NetVolume,Trimble Connect Quantity Data',
              name: 'NetVolume',
              setName: 'Trimble Connect Quantity Data',
              type: 'volumeMeasure',
            },
          ];
          component.mappedQuantities = [
            {
              quantityName: MappingQuantities.netVolume,
              mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
            },
            {
              quantityName: MappingQuantities.bottomSurfaceArea,
              mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
            },
          ];
        });
  
        it('should save template', async () => {
          await component.addModel(['Assembly Code,Identity Data']);
  
          expect(modelsFacade.saveTemplate).toHaveBeenCalledWith({
            id: null,
            name: templateName,
            itemTypes: ['wall'],
            modelProperties: [
              'Assembly Code,Identity Data',
              'NetSurfaceArea,Trimble Connect Quantity Data',
              'NetVolume,Trimble Connect Quantity Data',
            ],
            quantityMappings: [
              {
                quantityName: MappingQuantities.netVolume,
                mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
              },
              {
                quantityName: MappingQuantities.bottomSurfaceArea,
                mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
              },
            ],
            groupProperties: ['Assembly Code,Identity Data'],
          });
        });
  
        it('should process the model', async () => {
          await component.addModel(['Assembly Code,Identity Data']);
  
          expect(processModelSpy).toHaveBeenCalled();
        });
      });
  
      describe('When "Continue without saving" button is clicked (indicates a falsy value being returned from prompt)', () => {
        beforeEach(async () => {
          dialogSpy.mockReturnValue({ afterClosed$: of(undefined) } as DialogRef);
        })
  
        it('should NOT save template', async () => {
          await component.addModel(['Assembly Code,Identity Data']);
  
          expect(modelsFacade.saveTemplate).not.toHaveBeenCalled();
        });
  
        it('should still process the model', async () => {
          await component.addModel(['Assembly Code,Identity Data']);
  
          expect(processModelSpy).toHaveBeenCalled();
        });
      });
    })

    
  })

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
    });

    it('should NOT display the template dropdown if the getFlagStatus returns false', () => {
      isTemplateFlagEnabledSignal.set(false);

      fixture.detectChanges();

      const templateDropdown = fixture.debugElement.nativeElement.querySelector('.add-model-template-dropdown');
      expect(component.isTemplateFlagEnabled()).toBeFalsy();
      expect(templateDropdown).toBeNull();
    });
  });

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
      beforeEach(() => {
        createComponent();
      });

      describe('When current step is Select Properties', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.PropertiesSelection;
          component.moveToPreviousStep();
        });

        it('should reset the Select Properties step and move back to Item Type selection step', () => {
          expect(component.currentStep).toBe(AddModelSteps.ItemTypeSelection);
        });
      });

      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.QuantityMappings;
          component.moveToPreviousStep();
        });

        it('should reset the Quantity Mappings step and move back to Properties Selection step', () => {
          expect(component.currentStep).toBe(AddModelSteps.PropertiesSelection);
        });
      });

      describe('When current step is TOI Builder', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.TOIBuilder;
          component.moveToPreviousStep();
        });

        it('should reset the TOI Builder step and move back to Quantity Mappings step', () => {
          expect(component.currentStep).toBe(AddModelSteps.QuantityMappings);
        });
      });
    });
  });
});
