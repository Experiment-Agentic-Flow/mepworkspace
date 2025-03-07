import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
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
import { PropertyInfo, SelectedQuantityFieldMapping, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { MappingQuantities } from '../../assets/default-data/mapping-quantities';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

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
  
  const dialogService= <Partial<MepDialogService>>{
    customDialog: () => ({
      afterClosed$: of(true),
    }),
  }
  const addModelDialogServiceMock = {
    selectedItemTypes$: new BehaviorSubject<ItemType[]>([]),
    selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
    selectedQuantityFieldMappings$: new BehaviorSubject<SelectedQuantityFieldMapping[]>([]),
    selectedToiBuilderProperties$: new BehaviorSubject<string[]>([]),
    selectedTemplate$: new Subject<Template>(),
    templateEdited$: new Subject<boolean>(),
    setSelectedTemplate: jest.fn(),
    resetToInitialState: jest.fn(),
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
        { provide: MepToastService, useValue: mepToastService },
        {provide: MepDialogService, useValue: dialogService}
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

  describe('OnInit()', () => {
    it('should call getAllTemplates on ngOnInit', () => {
      createComponent();
      component.ngOnInit();
      expect(modelsFacade.getAllTemplates).toHaveBeenCalled();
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

  describe('selectedTemplate', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should be set when there is a new value emitted', () => {
      const templateToSetSelected = { id: 'selected' } as Template;

      addModelDialogServiceMock.selectedTemplate$.next(templateToSetSelected);

      expect(component.selectedTemplate).toEqual(templateToSetSelected);
    });
  });

  describe('templateEdited', () => {
    it('should update editedTemplate on templateEdited$ change', () => {
      createComponent();
      addModelDialogServiceMock.templateEdited$.next(true);
      expect(component.templateEdited).toBe(true);
    });
  });

  describe('onTemplateOptionClicked', () => {
    beforeEach(() => {
      createComponent();
      component.isSaveAsNewTemplateProcessInitiated = false;
    });

    describe('When option clicked is "save as new template"', () => {
      it('should start the "save as new template" process', () => {
        component.onTemplateOptionClicked(TemplateOptions.saveAs);
        fixture.detectChanges();

        expect(component.isSaveAsNewTemplateProcessInitiated).toBeTrue();
      });

      it('should set text from the selected template if one is selected', () => {
        const translationSpy = jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce('CopyTextTranslated');
        const existingTemplateName = 'Existing';
        component.selectedTemplate = { name: existingTemplateName } as Template;

        component.onTemplateOptionClicked(TemplateOptions.saveAs);
        fixture.detectChanges();

        expect(component.saveAsTemplateName).toEqual(`${existingTemplateName} (CopyTextTranslated)`);
      });
    });

    // this test is just to cover for the default switch case and will need to be updated as the options are added
    it('should not start save as new template process when option clicked is not "Save as new template"', () => {
      component.onTemplateOptionClicked('abc' as any);

      expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
    });

    describe('When option clicked is "discard changes"', () => {
      let showDiscardConfirmationDialogSpy: jest.SpyInstance;
      const mockTemplate: Template = { name: 'Test Template' } as Template;

      beforeEach(() => {
        showDiscardConfirmationDialogSpy = jest.spyOn(component as any, 'showDiscardConfirmationDialog');
        component.selectedTemplate = mockTemplate;
      });

      it('should open the discard confirmation dialog with the selected template', () => {
        component.onTemplateOptionClicked(TemplateOptions.discardChanges);
        fixture.detectChanges();

        expect(showDiscardConfirmationDialogSpy).toHaveBeenCalledWith(mockTemplate);
      });
    });
  });

  describe('onTemplateSaveAsConfirmation', () => {
    beforeEach(() => {
      createComponent();
    });

    describe('When confirmation is false - Indicating Cancel button is clicked', () => {
      it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
        component.isSaveAsNewTemplateProcessInitiated = true;
        component.saveAsTemplateName = 'Some text';

        await component.onTemplateSaveAsConfirmation(false);

        expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        expect(component.saveAsTemplateName).toBe('');
      });

      it('should should not make a call to save template', async () => {
        const spy = jest.spyOn(component[`modelsFacade`], 'saveTemplate');

        await component.onTemplateSaveAsConfirmation(false);

        expect(spy).not.toHaveBeenCalled();
      });
    });

    describe('When confirmation is true - Indicating Save button is clicked', () => {
      const saveTemplateName = 'new template';
      beforeEach(async () => {
        component.saveAsTemplateName = saveTemplateName;
        const selectedItemTypes: ItemType[] = [ { id: 'itemTypeId1', name: 'itemTypeName1' } ];
        const selectedProperties: PropertyInfo[] = [ { id: 'propertyId1'  } as PropertyInfo ];
        const selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [
          { id: 'height', mappingFields: [ 'map1' ] } as SelectedQuantityFieldMapping 
        ];
        const selectedToiBuilderProperties: string[] = ['group1', 'group2'];
        addModelDialogServiceMock.selectedItemTypes$.next(selectedItemTypes);
        addModelDialogServiceMock.selectedModelProperties$.next(selectedProperties);
        addModelDialogServiceMock.selectedQuantityFieldMappings$.next(selectedQuantityFieldMappings);
        addModelDialogServiceMock.selectedToiBuilderProperties$.next(selectedToiBuilderProperties);
      });

      it('should make a call to save a new template from the existing selected values', async () => {
        modelsFacade.templateSaveResponse$ = of({ isSuccess: true, template: { name: saveTemplateName } as Template  });
        
        await component.onTemplateSaveAsConfirmation(true);

        expect(modelsFacade.saveTemplate).toHaveBeenCalledWith({
          id: null,
          name: saveTemplateName,
          itemTypes: [ 'itemTypeId1' ],
          modelProperties: [ 'propertyId1' ],
          quantityMappings: [ { quantityName: 'height',  mappingFields: [ 'map1'] } ],
          groupProperties: ['group1', 'group2']
        } as Template);
      });

      describe('when call to save template is a success', () => {
        const translatedMessage = 'I am translated';
        beforeEach(() => {
          modelsFacade.templateSaveResponse$ = of({ isSuccess: true, template: { name: saveTemplateName } as Template  });
          jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
        });

        it('should show a success toast with expected translated message', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(mepToastService.success).toHaveBeenCalledWith(translatedMessage);
        });

        it('should set the new template as selected', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(addModelDialogServiceMock.setSelectedTemplate).toHaveBeenCalledWith({ name: saveTemplateName });
        });

        it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.saveAsTemplateName = 'Some text';
  
          await component.onTemplateSaveAsConfirmation(false);
  
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
          expect(component.saveAsTemplateName).toBe('');
        });
      });

      describe('when call to save template is a failure', () => {
        const translatedMessage = 'I am translated';
        beforeEach(() => {
          modelsFacade.templateSaveResponse$ = of({ isSuccess: false, template: { name: saveTemplateName } as Template  });
          jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
        });

        it('should show an error toast with expected translated message', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(mepToastService.error).toHaveBeenCalledWith(translatedMessage);
        });

        it('should NOT set the new template as selected', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(addModelDialogServiceMock.setSelectedTemplate).not.toHaveBeenCalled();
        });

        it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.saveAsTemplateName = 'Some text';
  
          await component.onTemplateSaveAsConfirmation(false);
  
          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
          expect(component.saveAsTemplateName).toBe('');
        });
      });
      describe('showDiscardConfirmationDialog()', () => {
        let dialogSpy: jest.SpyInstance;
        let resetToInitialStateSpy: jest.SpyInstance;
        const mockTemplate: Template = { name: 'Test Template' } as Template;
      
        beforeEach(() => {
          dialogSpy = jest.spyOn(dialogService, 'customDialog');
          dialogSpy.mockReturnValue({
            afterClosed$: of(true),
          } as DialogRef);
      
          // Spy on the resetToInitialState method
          resetToInitialStateSpy = jest.spyOn(addModelDialogService, 'resetToInitialState');
        });
      
        it('should open the confirmation dialog with expected parameters', () => {
          component['showDiscardConfirmationDialog'](mockTemplate);
      
          expect(dialogSpy).toHaveBeenCalledWith({
            isCloseDisabled: true,
            dialogHeight: '170px',
            dialogMinHeight: '120px',
            dialogWidth: '420px',
            title: component['translocoService'].translate('modelsFeature.discardChangesDialog.title'),
            message: component['translocoService'].translate(
              'modelsFeature.discardChangesDialog.message',
              { templateName: mockTemplate.name }
            ),
            primaryButtonText: component['translocoService'].translate('modelsFeature.discardChangesDialog.discard'),
            secondaryButtonText: component['translocoService'].translate('modelsFeature.discardChangesDialog.cancel'),
          });
        });
      
        it('should call resetToInitialState when user confirms the dialog', () => {
          component['showDiscardConfirmationDialog'](mockTemplate);
      
          expect(resetToInitialStateSpy).toHaveBeenCalled();
        });
      
        it('should NOT call resetToInitialState when user cancels the dialog', () => {
          dialogSpy.mockReturnValueOnce({ afterClosed$: of(false) } as DialogRef);
      
          component['showDiscardConfirmationDialog'](mockTemplate);
      
          expect(resetToInitialStateSpy).not.toHaveBeenCalled();
        });
      });
      
    });
  });
  
  describe('deleteTemplate()', () => {
    let mepDialogServiceSpy: jest.SpyInstance;
    let translateSpy: jest.SpyInstance;
    let template: Template;

    beforeEach(() => {
      createComponent();
      mepDialogServiceSpy = jest.spyOn(component['mepDialogService'], 'customDialog');
      translateSpy = jest.spyOn(component['translocoService'], 'translate');
      template = { id: '1', name: 'Template1' } as Template;
    });

    it('should show dialog with correct configuration', async () => {
      const translatedTitle = 'Delete Template';
      const translatedMessage = 'Are you sure you want to delete Template1?';
      const translatedDeleteButton = 'Delete';
      const translatedCancelButton = 'Cancel';

      translateSpy
        .mockReturnValueOnce(translatedTitle)
        .mockReturnValueOnce(translatedMessage)
        .mockReturnValueOnce(translatedDeleteButton)
        .mockReturnValueOnce(translatedCancelButton);

      await component[`deleteTemplate`](template);

      expect(mepDialogServiceSpy).toHaveBeenCalledWith({
        isCloseDisabled: true,
        dialogHeight: '174px',
        dialogMinHeight: '120px',
        dialogWidth: '420px',
        title: translatedTitle,
        message: translatedMessage,
        primaryButtonText: translatedDeleteButton,
        secondaryButtonText: translatedCancelButton
      });
    });

    describe('when confirmed', () => {
      beforeEach(() => {
        mepDialogServiceSpy.mockReturnValue({ afterClosed$: of(true) });
      });

      it('should call deleteTemplate method with the template', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template });

        await component[`deleteTemplate`](template);

        expect(modelsFacade.deleteTemplate).toHaveBeenCalledWith(template);
      });

      it('should show success toast when delete is successful', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template });
        translateSpy.mockReturnValue('Template deleted successfully');

        await component[`deleteTemplate`](template);

        expect(mepToastService.success).toHaveBeenCalledWith('Template deleted successfully');
        expect(mepToastService.error).not.toHaveBeenCalled();
      });

      it('should show error toast when delete fails', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: false, template });
        translateSpy.mockReturnValue('Failed to delete template');

        await component[`deleteTemplate`](template);

        expect(mepToastService.error).toHaveBeenCalledWith('Failed to delete template');
        expect(mepToastService.success).not.toHaveBeenCalled();
      });
    });

    describe('when not confirmed', () => {
      beforeEach(() => {
        mepDialogServiceSpy.mockReturnValue({ afterClosed$: of(false) });
      });

      it('should not delete template or show toasts', async () => {
        await component[`deleteTemplate`](template);

        expect(modelsFacade.deleteTemplate).not.toHaveBeenCalled();
        expect(mepToastService.success).not.toHaveBeenCalled();
        expect(mepToastService.error).not.toHaveBeenCalled();
      });
    });
  });

  describe('handleTemplateDelete()', () => {
    let event: Event;
    let template: Template;
    let deleteTemplateSpy: jest.SpyInstance;

    beforeEach(() => {
      createComponent();
      event = new Event('click');
      jest.spyOn(event, 'stopPropagation');
      template = { id: '1', name: 'Template1' } as Template;
      deleteTemplateSpy = jest.spyOn(component as any, 'deleteTemplate');
    });

    it('should stop event propagation and call deleteTemplate', () => {
      component.handleTemplateDelete(event, template);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(deleteTemplateSpy).toHaveBeenCalledWith(template);
    });
  });
});
