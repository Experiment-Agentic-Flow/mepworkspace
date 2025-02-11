import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { BehaviorSubject, of } from 'rxjs';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CUSTOM_ELEMENTS_SCHEMA, InjectionToken, signal, WritableSignal } from '@angular/core';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlags } from '../../../../../models-flags';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyInfo, SelectedQuantityFieldMapping, Template } from '@hcworkspace/livecount/models/model';
import { MappingQuantities } from '../../assets/default-data/mapping-quantities';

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

  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  const dialogServiceStub = <Partial<DialogService>>{
    open: (): Partial<DialogRef> => {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(async () => {
    const addModelDialogServiceMock = {
      selectedItemTypes$: new BehaviorSubject<ItemType[]>([]),
      selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      selectedQuantityFieldMappings$: new BehaviorSubject<SelectedQuantityFieldMapping[]>([]),
      selectedToiBuilderProperties$: new BehaviorSubject<string[]>([]),
      setSelectedTemplate: jest.fn(),
    };

    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);
    modelsFacade.templates$ = of([]);
    modelsFacade.saveTemplate = jest.fn();
    modelsFacade.getAllTemplates = jest.fn();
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
        { provide: DialogService, useValue: dialogServiceStub },
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock },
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

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('OnInit()', () => {
    it('should call getAllTemplates on ngOnInit', () => {
      createComponent();
      component.ngOnInit();
      expect(modelsFacade.getAllTemplates).toHaveBeenCalled();
    });
  });

  describe('subscribeToAddModelDialogService()', () => {
    it('should subscribe to addModelDialogService observables and set component properties', () => {
      createComponent();
      const selectedItemTypes = [
        { id: 'slab', name: 'Slab' },
        { id: 'stair', name: 'Stair' },
        { id: 'surface', name: 'Surface' },
      ];
      const selectedModelProperties = [
        { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
      ];
      const selectedQuantityFieldMappings = [
        { id: 'length' as keyof typeof MappingQuantities , name: 'Length' as MappingQuantities, mappingFields: ['Length,Other'] },
        { id: 'width' as keyof typeof MappingQuantities, name: 'Width' as MappingQuantities, mappingFields: ['Width,Other'] },
      ];
      const selectedToiBuilderProperties = ['Assembly Code,Identity Data'];
    
      (addModelDialogService.selectedItemTypes$ as BehaviorSubject<ItemType[]>).next(selectedItemTypes);
      (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedModelProperties);
      (addModelDialogService.selectedQuantityFieldMappings$ as BehaviorSubject<SelectedQuantityFieldMapping[]>).next(selectedQuantityFieldMappings);
      (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(selectedToiBuilderProperties);
    
      component.subscribeToAddModelDialogServices();
    
      expect(component.selectedItemTypes).toEqual(selectedItemTypes.map((itemType) => itemType.id));
      expect(component.selectedProperties).toEqual(selectedModelProperties.map((property) => property.id));
      expect(component.mappedQuantities).toEqual(
        selectedQuantityFieldMappings
          .filter((quantity) => quantity.mappingFields.length > 0)
          .map((quantity) => ({
            quantityName: quantity.id,
            mappingFields: quantity.mappingFields,
          }))
      );
      expect(component.selectedToiBuilderProperties).toEqual(selectedToiBuilderProperties);
    });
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

      const subscribeToAddModelDialogServicesSpy = jest.spyOn(component, 'subscribeToAddModelDialogServices');
      component.addModel();

      flush();
      expect(component.close.emit).toHaveBeenCalledTimes(1);
      expect(subscribeToAddModelDialogServicesSpy).toHaveBeenCalled();
    }));

    it('should not add model if load file thumbnail from Trimble Connect fails', async () => {
      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [Promise.reject('error')],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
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
            { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
            { id: 'NetSurfaceArea,Trimble Connect Quantity Data', name: 'NetSurfaceArea', setName: 'Trimble Connect Quantity Data', type: 'number' },
            { id: 'NetVolume,Trimble Connect Quantity Data', name: 'NetVolume', setName: 'Trimble Connect Quantity Data', type: 'number' },
          ];
          const selectedQuantityFieldMappings = [
            { id: 'netVolume' as keyof typeof MappingQuantities, name: 'NetVolume' as MappingQuantities, mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'] },
            { id: 'bottomSurfaceArea' as keyof typeof MappingQuantities, name: 'BottomSurfaceArea' as MappingQuantities, mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'] },
          ];
          const selectedToiBuilderProperties = ['Assembly Code,Identity Data'];

          (addModelDialogService.selectedItemTypes$ as BehaviorSubject<ItemType[]>).next(selectedItemTypes);
          (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedProperties);
          (addModelDialogService.selectedQuantityFieldMappings$ as BehaviorSubject<SelectedQuantityFieldMapping[]>).next(selectedQuantityFieldMappings);
          (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(selectedToiBuilderProperties);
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
            quantityMappings: [
              {
                quantityName: 'netVolume',
                mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
              },
              {
                quantityName: 'bottomSurfaceArea',
                mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
              },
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
    describe('On click (moveToNextStep())', () => {
      beforeEach(() => {
        createComponent();
      });

      describe('When current step is Select Item Types', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.ItemTypeSelection;
          component.moveToNextStep();
        });

        it('should reset the Select Item Types step and move forward to Select Properties step', () => {
          expect(component.currentStep).toBe(AddModelSteps.PropertiesSelection);
        });
      });

      describe('When current step is Select Properties', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.PropertiesSelection;
          component.moveToNextStep();
        });

        it('should reset the Select Properties step and move forward to Quantity Mappings step', () => {
          expect(component.currentStep).toBe(AddModelSteps.QuantityMappings);
        });
      });

      describe('When current step is Quantity Mappings', () => {
        beforeEach(() => {
          component.currentStep = AddModelSteps.QuantityMappings;
          component.moveToNextStep();
        });

        it('should reset the Quantity Mappings step and move forward to TOI Builder step', () => {
          expect(component.currentStep).toBe(AddModelSteps.TOIBuilder);
        });
      });
    });
  });

  describe('onTemplateChange()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should set the selected template', () => {
      const template = {
        id: '1',
        name: 'Template1',
        itemTypes: ['objectType'],
        modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
        quantityMappings: [
          { quantityName: 'length' as keyof typeof MappingQuantities, mappingFields: ['Length,Other'] },
          { quantityName: 'width' as keyof typeof MappingQuantities, mappingFields: ['Width,Other'] },
        ],
        groupProperties: ['Assembly Code,Identity Data'],
      };

      component.onTemplateChange(template);

      expect(addModelDialogService.setSelectedTemplate).toHaveBeenCalledWith(template);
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

  it('should sort templates by name', (done) => {
    const unsortedTemplates: Template[] = [
      { id: '3', name: 'Template 3', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '1', name: 'Template 1', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '2', name: 'Template 2', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] }
    ];
    const sortedTemplates = [
      { id: '1', name: 'Template 1', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '2', name: 'Template 2', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '3', name: 'Template 3', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] }
    ];
    modelsFacade.templates$ = of(unsortedTemplates);

    createComponent();

    component.templates$.subscribe(templates => {
      expect(templates).toEqual(sortedTemplates);
      done();
    });
  });
});
