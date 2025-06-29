import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CUSTOM_ELEMENTS_SCHEMA, InjectionToken, signal, WritableSignal } from '@angular/core';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlags } from '../../../../../models-flags';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyInfo, PropertyType, SelectedQuantityFieldMapping, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { MappingQuantities } from '../../assets/default-data/mapping-quantities';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

// Define the ENVIRONMENT_TYPE token
export const ENVIRONMENT_TYPE = new InjectionToken<string>('ENVIRONMENT_TYPE');

describe(AddModelsComponent.name, () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let estimatesApiStub = MockService(EstimatesApi);
  let featureFlagSignalMock: WritableSignal<boolean>;
  let featureFlagsApi: FeatureFlagsApi;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  let mepToastService: jest.Mocked<Partial<MepToastService>>;

  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  const dialogServiceStub = <Partial<DialogService>>{
    open: (): Partial<DialogRef> => {
      return { afterClosed$: of(undefined) };
    },
  };
  const addModelDialogServiceMock = {
    selectedItemTypes$: new BehaviorSubject<ItemType[]>([]),
    selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
    selectedQuantityFieldMappings$: new BehaviorSubject<SelectedQuantityFieldMapping[]>([]),
    selectedToiBuilderProperties$: new BehaviorSubject<string[]>([]),
    setSelectedTemplate: jest.fn(),
    getCurrentSelectedData: jest.fn(),
  };

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);
    modelsFacade.templates$ = of([]);
    modelsFacade.templateDeleteResponse$ = new Subject<any>();
    modelsFacade.saveTemplate = jest.fn();
    modelsFacade.deleteTemplate = jest.fn();
    modelsFacade.getAllTemplates = jest.fn();
    modelsFacade.templateSaveResponse$ = new Subject<any>();
    featureFlagSignalMock = signal(false);
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => featureFlagSignalMock,
    });
    mepToastService = {
      success: jest.fn(),
      error: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [
        AddModelsComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(SaveTemplateComponent),
        MockComponent(DxPopupComponent),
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
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DialogService, useValue: dialogServiceStub },
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock },
        { provide: MepToastService, useValue: mepToastService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .overrideComponent(AddModelsComponent, {
        set: {
          providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock }],
        },
      })
      .compileComponents();

    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
  }

  beforeEach(() => jest.clearAllMocks());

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
        selectedItemTypes: [],
      };

      component.addModel();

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
        selectedItemTypes: [],
      };
      await component.addModel();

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
        selectedItemTypes: [],
      };
      processModelSpy = jest.spyOn(component, 'processModel');
    });

    describe(`When the feature flag ${FeatureFlags.LC_AddModelTemplate} is disabled`, () => {
      beforeEach(() => {
        featureFlagSignalMock.set(false);
      });

      it(`should NOT be shown when add model is clicked`, async () => {
        await component.addModel();

        expect(dialogSpy).not.toHaveBeenCalled();
      });
    });

    describe(`When the feature flag ${FeatureFlags.LC_AddModelTemplate} is enabled`, () => {
      beforeEach(() => {
        featureFlagSignalMock.set(true);
      });

      it(`should not be shown when add model is clicked and template is loaded`, async () => {
        component.selectedTemplate = {
          id: '1',
          name: 'Template1',
          itemTypes: ['objectType'],
          modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
          quantityMappings: [
            { quantityName: 'length', mappingFields: ['Length,Other'] },
            { quantityName: 'width', mappingFields: ['Width,Other'] },
          ],
          groupProperties: ['Assembly Code,Identity Data'],
        };
        await component.addModel();

        expect(dialogSpy).not.toHaveBeenCalled();
      });

      it(`should be shown when add model is clicked and no template is loaded`, async () => {
        component.selectedTemplate = null;
        await component.addModel();

        expect(dialogSpy).toHaveBeenCalledWith(SaveTemplateComponent, { width: '550px' });
      });

      describe('when "Save Template" button is clicked (indicates a truthy value being returned from prompt)', () => {
        const templateName = 'templateName';
        beforeEach(() => {
          dialogSpy.mockReturnValue({ afterClosed$: of(templateName) } as DialogRef);
          const selectedItemTypes = [
            { id: 'wall', name: 'Wall' },
          ];
          const selectedProperties = [
            { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: PropertyType.StringValue },
            { id: 'NetSurfaceArea,Trimble Connect Quantity Data', name: 'NetSurfaceArea', setName: 'Trimble Connect Quantity Data', type: PropertyType.IntValue },
            { id: 'NetVolume,Trimble Connect Quantity Data', name: 'NetVolume', setName: 'Trimble Connect Quantity Data', type: PropertyType.IntValue },
          ];
          const selectedToiBuilderProperties = ['Assembly Code,Identity Data'];

          (addModelDialogService.selectedItemTypes$ as BehaviorSubject<ItemType[]>).next(selectedItemTypes);
          (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedProperties);
          (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(selectedToiBuilderProperties);
          addModelDialogServiceMock.getCurrentSelectedData.mockReturnValue({
            selectedItemTypes: selectedItemTypes.map((itemType) => itemType.id),
            selectedProperties: selectedProperties.map((property) => property.id),
            selectedToiBuilderProperties,
          });
        });

        it('should save template', async () => {
          component.selectedTemplate = undefined;

          await component.addModel();

          expect(modelsFacade.saveTemplate).toHaveBeenCalledWith({
            id: null,
            name: templateName,
            itemTypes: ['wall'],
            modelProperties: [
              'Assembly Code,Identity Data',
              'NetSurfaceArea,Trimble Connect Quantity Data',
              'NetVolume,Trimble Connect Quantity Data',
            ],
            groupProperties: ['Assembly Code,Identity Data'],
          });
        });

        it('should process the model', async () => {
          await component.addModel();

          expect(processModelSpy).toHaveBeenCalled();
        });
      });

      describe('When "Continue without saving" button is clicked (indicates a falsy value being returned from prompt)', () => {
        beforeEach(async () => {
          dialogSpy.mockReturnValue({ afterClosed$: of(undefined) } as DialogRef);
        });

        it('should NOT save template', async () => {
          await component.addModel();

          expect(modelsFacade.saveTemplate).not.toHaveBeenCalled();
        });

        it('should still process the model', async () => {
          await component.addModel();

          expect(processModelSpy).toHaveBeenCalled();
        });
      });
    });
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

      expect(component.isTemplateFlagEnabled()).toBeTruthy();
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
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToPreviousStep();
        });

        it('should move back to Item Type selection step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.ItemTypeSelection);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });

      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.QuantityMappings;
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToPreviousStep();
        });

        it('should move back to Properties Selection step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.PropertiesSelection);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });

      describe('When current step is TOI Builder', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.TOIBuilder;
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToPreviousStep();
        });

        it('should move back to Quantity Mappings step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.QuantityMappings);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });
    });
    describe('On click (moveToNextStep())', () => {
      beforeEach(() => {
        createComponent();
      });

      describe('When current step is Select Item Types', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.ItemTypeSelection;
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToNextStep();
        });

        it('should move forward to Select Properties step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.PropertiesSelection);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });

      describe('When current step is Select Properties', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.PropertiesSelection;
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToNextStep();
        });

        it('should move forward to Quantity Mappings step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.QuantityMappings);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });

      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.QuantityMappings;
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.moveToNextStep();
        });

        it('should move forward to TOI Builder step, and cancel the save as new template process', () => {
          expect(component.currentStep).toBe(AddModelSteps.TOIBuilder);
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        });
      });
    });
  });

  describe('ngOnDestroy()', () => {
    it('should complete unsubscribe$ on ngOnDestroy', () => {
      jest.spyOn(component['unsubscribe$'], 'next');
      jest.spyOn(component['unsubscribe$'], 'complete');

      component.ngOnDestroy();

      expect(component['unsubscribe$'].next).toHaveBeenCalled();
      expect(component['unsubscribe$'].complete).toHaveBeenCalled();
    });
  });
  describe('onAddModel()', () => {
    let processModelSpy: jest.SpyInstance;
    let emitCloseSpy: jest.SpyInstance;
    const mockModelDetails = {
      allFilesPromises: [
        Promise.resolve({
          blob: new Blob(['test content'], { type: 'text/plain' }),
          fileName: 'test_file.rvt',
          connectFileId: 'test_connect_id',
        }),
      ],
      selectedEstimateId: 'test_estimate_id',
      selectedProjectId: 'test_project_id',
      selectedCustomerId: 'test_customer_id',
      selectedItemTypes: [],
    };
    beforeEach(() => {
      createComponent();
      processModelSpy = jest.spyOn(component, 'processModel').mockImplementation();
      emitCloseSpy = jest.spyOn(component.close, 'emit');
    });

    it('should assign the provided model details to selectedModelDetails', async () => {
      await component.onAddModel();
      
      expect(component.selectedModelDetails).toEqual(mockModelDetails);
    });

    it('should emit close event', async () => {
      await component.onAddModel();
      
      expect(emitCloseSpy).toHaveBeenCalledTimes(1);
    });

    it('should call processModel', async () => {
      await component.onAddModel();
      
      expect(processModelSpy).toHaveBeenCalledTimes(1);
  });
});

describe('onItemTypesSelected', () => {
    const mockItemTypes = [
      { id: 'type1', name: 'Type 1' } as ItemType,
      { id: 'type2', name: 'Type 2' } as ItemType
    ];

    beforeEach(() => {
      createComponent();
      // Initialize selectedModelDetails to test updateModelWithItemTypes
      component.selectedModelDetails = {
        allFilesPromises: [],
        selectedEstimateId: 'test-estimate',
        selectedProjectId: 'test-project',
        selectedCustomerId: 'test-customer',
        selectedItemTypes: []
      };
    });

    it('should initialize with default values', () => {
      expect(component.hasSelectedItemTypes).toBeFalse();
      expect(component.selectedItemTypes).toEqual([]);
    });

    it('should set hasSelectedItemTypes to true when called', () => {
      component.onItemTypesSelected(mockItemTypes);
      expect(component.hasSelectedItemTypes).toBeTrue();
    });

    it('should update selectedItemTypes with provided items', () => {
      component.onItemTypesSelected(mockItemTypes);
      expect(component.selectedItemTypes).toEqual(mockItemTypes);
    });

    it('should update selectedModelDetails through updateModelWithItemTypes', () => {
      // Act
      component.onItemTypesSelected(mockItemTypes);

      // Assert
      expect(component.selectedModelDetails.selectedItemTypes).toEqual(mockItemTypes);
    });

    it('should handle empty array input', () => {
      component.onItemTypesSelected([]);
      
      expect(component.hasSelectedItemTypes).toBeTrue();
      expect(component.selectedItemTypes).toEqual([]);
      expect(component.selectedModelDetails.selectedItemTypes).toEqual([]);
    });

    describe('when selectedModelDetails is undefined', () => {
      beforeEach(() => {
        component.selectedModelDetails = undefined;
      });

      it('should not throw error when updating selectedItemTypes', () => {
        expect(() => {
          component.onItemTypesSelected(mockItemTypes);
        }).not.toThrow();

        expect(component.hasSelectedItemTypes).toBeTrue();
        expect(component.selectedItemTypes).toEqual(mockItemTypes);
      });
    });

    describe('updateModelWithItemTypes behavior', () => {
      it('should only update when selectedModelDetails exists', () => {
        // Setup initial state
        const initialItems = [{ id: 'initial', name: 'Initial' } as ItemType];
        component.selectedModelDetails.selectedItemTypes = initialItems;
        
        // Update with new items
        component.onItemTypesSelected(mockItemTypes);
        
        // Verify update
        expect(component.selectedModelDetails.selectedItemTypes).toEqual(mockItemTypes);
        expect(component.selectedModelDetails.selectedItemTypes).not.toEqual(initialItems);
      });

      it('should preserve other selectedModelDetails properties while updating itemTypes', () => {
        // Setup initial state with all properties
        const initialState = {
          allFilesPromises: [Promise.resolve({
            blob: new Blob(),
            fileName: 'test.txt',
            connectFileId: 'test-id'
          })],
          selectedEstimateId: 'estimate-id',
          selectedProjectId: 'project-id',
          selectedCustomerId: 'customer-id',
          selectedItemTypes: []
        };
        component.selectedModelDetails = { ...initialState };

        // Act
        component.onItemTypesSelected(mockItemTypes);

        // Assert - check all properties except selectedItemTypes remain unchanged
        expect(component.selectedModelDetails.allFilesPromises).toEqual(initialState.allFilesPromises);
        expect(component.selectedModelDetails.selectedEstimateId).toBe(initialState.selectedEstimateId);
        expect(component.selectedModelDetails.selectedProjectId).toBe(initialState.selectedProjectId);
        expect(component.selectedModelDetails.selectedCustomerId).toBe(initialState.selectedCustomerId);
        // Verify only selectedItemTypes was updated
        expect(component.selectedModelDetails.selectedItemTypes).toEqual(mockItemTypes);
      });
    });
  });

describe('onModelSelected', () => {
    const mockItemTypes = [
      { id: 'type1', name: 'Type 1' } as ItemType,
      { id: 'type2', name: 'Type 2' } as ItemType
    ];

    const mockModelDetails = {
      allFilesPromises: [Promise.resolve({
        blob: new Blob(['test content'], { type: 'text/plain' }),
        fileName: 'test_file.rvt',
        connectFileId: 'test_connect_id'
      })],
      selectedEstimateId: 'test_estimate_id',
      selectedProjectId: 'test_project_id',
      selectedCustomerId: 'test_customer_id',
      isFileSelected: true
    };

    beforeEach(() => {
      createComponent();
      component.selectedItemTypes = mockItemTypes;
    });

    it('should set hasModelSelected based on isFileSelected', () => {
      // Test when isFileSelected is true
      component.onModelSelected({ ...mockModelDetails, isFileSelected: true });
      expect(component.hasModelSelected).toBeTrue();

      // Test when isFileSelected is false
      component.onModelSelected({ ...mockModelDetails, isFileSelected: false });
      expect(component.hasModelSelected).toBeFalse();
    });

    it('should update selectedModelDetails when isFileSelected is true', () => {
      component.onModelSelected({ ...mockModelDetails, isFileSelected: true });

      expect(component.selectedModelDetails).toEqual({
        ...mockModelDetails,
        selectedItemTypes: mockItemTypes
      });
    });

    it('should not update selectedModelDetails when isFileSelected is false', () => {
      const previousModelDetails = {
        allFilesPromises: [],
        selectedEstimateId: 'previous_id',
        selectedProjectId: 'previous_project',
        selectedCustomerId: 'previous_customer',
        selectedItemTypes: []
      };
      component.selectedModelDetails = { ...previousModelDetails };

      component.onModelSelected({ ...mockModelDetails, isFileSelected: false });

      expect(component.selectedModelDetails).toEqual(previousModelDetails);
    });

    it('should preserve existing selectedItemTypes when updating selectedModelDetails', () => {
      const existingItemTypes = [{ id: 'existing', name: 'Existing Type' } as ItemType];
      component.selectedItemTypes = existingItemTypes;

      component.onModelSelected({ ...mockModelDetails, isFileSelected: true });

      expect(component.selectedModelDetails.selectedItemTypes).toEqual(existingItemTypes);
    });

    it('should handle undefined selectedItemTypes', () => {
      component.selectedItemTypes = undefined;

      component.onModelSelected({ ...mockModelDetails, isFileSelected: true });

      expect(component.selectedModelDetails.selectedItemTypes).toEqual(undefined);
    });
  });
});
