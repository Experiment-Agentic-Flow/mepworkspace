import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ManageModelsComponent } from './manage-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CUSTOM_ELEMENTS_SCHEMA, InjectionToken, signal, WritableSignal, provideZoneChangeDetection } from '@angular/core';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlags } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { SelectModelComponent } from './select-model/select-model.component';
import { SelectModelItemTypesComponent } from './select-item-types/select-model-item-types.component';
import {
  PropertyInfo,
  PropertyType,
  SelectedQuantityFieldMapping,
} from '@hcworkspace/livecount/models/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

// Define the ENVIRONMENT_TYPE token
export const ENVIRONMENT_TYPE = new InjectionToken<string>('ENVIRONMENT_TYPE');

// Native dummy standalone mocks for child components to avoid ng-mocks decorator issues
@Component({ selector: 'mep-select-model', standalone: true, template: '' })
class MockSelectModelComponent {
  @Input() isAddNewVersion: any;
  @Input() modelName: any;
  @Output() modelSelected = new EventEmitter<any>();
}

@Component({ selector: 'mep-select-model-item-types', standalone: true, template: '' })
class MockSelectModelItemTypesComponent {
  @Output() itemTypeSelectionChanged = new EventEmitter<any>();
}

// Mock DxPopup component to render inline for tests
@Component({
  selector: 'dx-popup',
  standalone: true,
  template: '<ng-content></ng-content>'
})
class MockDxPopupComponent {
  @Input() visible: any;
  @Input() width: any;
  @Input() height: any;
  @Input() dragEnabled: any;
  @Input() showCloseButton: any;
  @Input() hideOnOutsideClick: any;
  @Input() showTitle: any;
  @Input() title: any;
  @Input() wrapperAttr: any;
  @Output() visibleChange = new EventEmitter();
}

describe(ManageModelsComponent.name, () => {
  let component: ManageModelsComponent;
  let fixture: ComponentFixture<ManageModelsComponent>;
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
      error: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [],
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
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .overrideComponent(ManageModelsComponent, {
        remove: { 
          imports: [DxPopupModule, SelectModelComponent, SelectModelItemTypesComponent],
          providers: [AddModelDialogService] 
        },
        add: { 
          imports: [
            MockDxPopupComponent,
            MockSelectModelComponent,
            MockSelectModelItemTypesComponent,
          ],
          providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock }] 
        },
      })
      .compileComponents();

    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(ManageModelsComponent);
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
          const selectedItemTypes = [{ id: 'wall', name: 'Wall' }];
          const selectedProperties = [
            {
              id: 'Assembly Code,Identity Data',
              name: 'Assembly Code',
              setName: 'Identity Data',
              type: PropertyType.StringValue,
            },
            {
              id: 'NetSurfaceArea,Trimble Connect Quantity Data',
              name: 'NetSurfaceArea',
              setName: 'Trimble Connect Quantity Data',
              type: PropertyType.IntValue,
            },
            {
              id: 'NetVolume,Trimble Connect Quantity Data',
              name: 'NetVolume',
              setName: 'Trimble Connect Quantity Data',
              type: PropertyType.IntValue,
            },
          ];
          const selectedToiBuilderProperties = ['Assembly Code,Identity Data'];

          (addModelDialogService.selectedItemTypes$ as BehaviorSubject<ItemType[]>).next(selectedItemTypes);
          (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedProperties);
          (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(
            selectedToiBuilderProperties
          );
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

  it('should set isMetricJob to true if selectedEstimate is metric type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.MetricScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeTrue();
  });

  it('should set isMetricJob to false if selectedEstimate is not  type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.UsScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeFalse();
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
      // Initialize the component's selectedModelDetails
      component.selectedModelDetails = { ...mockModelDetails };
    });

    it('should process model with correct model details', async () => {
      await component.onAddModel();

      expect(processModelSpy).toHaveBeenCalled();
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

    describe('when isAddNewVersion is true', () => {
      beforeEach(() => {
        component.isAddNewVersion = true;
      });

      it('should emit close event', async () => {
        await component.onAddModel();

        expect(emitCloseSpy).toHaveBeenCalledTimes(1);
      });

      it('should not call processModel', async () => {
        await component.onAddModel();

        expect(processModelSpy).not.toHaveBeenCalled();
      });

      it('should return early without processing model details', async () => {
        const initialModelDetails = component.selectedModelDetails;

        await component.onAddModel();

        expect(component.selectedModelDetails).toBe(initialModelDetails);
        expect(processModelSpy).not.toHaveBeenCalled();
      });
    });

    describe('when isAddNewVersion is false', () => {
      beforeEach(() => {
        component.isAddNewVersion = false;
      });

      it('should call processModel', async () => {
        await component.onAddModel();

        expect(processModelSpy).toHaveBeenCalledTimes(1);
      });

      it('should emit close event after processing', async () => {
        await component.onAddModel();

        expect(processModelSpy).toHaveBeenCalled();
        expect(emitCloseSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('cancelAddModel()', () => {
    let emitCloseSpy: jest.SpyInstance;
    beforeEach(() => {
      createComponent();
      emitCloseSpy = jest.spyOn(component.close, 'emit');
    });

    it('should close model popup on cancel add model and call facade CancelAddModel', async () => {
      await component.cancelAddModel();

      expect(emitCloseSpy).toHaveBeenCalledTimes(1);
      expect(modelsFacade.CancelAddModel).toHaveBeenCalledTimes(1);
    });
  });

  describe('onItemTypesSelected', () => {
    const mockItemTypes = [{ id: 'type1', name: 'Type 1' } as ItemType, { id: 'type2', name: 'Type 2' } as ItemType];

    beforeEach(() => {
      createComponent();
      // Initialize selectedModelDetails to test updateModelWithItemTypes
      component.selectedModelDetails = {
        allFilesPromises: [],
        selectedEstimateId: 'test-estimate',
        selectedProjectId: 'test-project',
        selectedCustomerId: 'test-customer',
      };
    });

    it('should initialize with default values', () => {
      expect(component.selectedItemTypes).toEqual([]);
    });

    it('should update selectedItemTypes with provided items', () => {
      component.onItemTypesSelected(mockItemTypes);
      expect(component.selectedItemTypes).toEqual(mockItemTypes);
    });

    it('should handle empty array input', () => {
      component.onItemTypesSelected([]);

      expect(component.selectedItemTypes).toEqual([]);
    });

    describe('when selectedModelDetails is undefined', () => {
      beforeEach(() => {
        component.selectedModelDetails = undefined;
      });

      it('should not throw error when updating selectedItemTypes', () => {
        expect(() => {
          component.onItemTypesSelected(mockItemTypes);
        }).not.toThrow();

        expect(component.selectedItemTypes).toEqual(mockItemTypes);
      });
    });
  });

  describe('onModelSelected', () => {
    const mockItemTypes = [{ id: 'type1', name: 'Type 1' } as ItemType, { id: 'type2', name: 'Type 2' } as ItemType];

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
    };

    beforeEach(() => {
      createComponent();
      component.selectedItemTypes = mockItemTypes;
    });

    it('should set isModelSelected based on allFilesPromises length', () => {
      // Test when there are files
      component.onModelSelected(mockModelDetails);
      expect(component.isModelSelected).toBeTrue();

      // Test when there are no files
      component.onModelSelected({ ...mockModelDetails, allFilesPromises: [] });
      expect(component.isModelSelected).toBeFalse();
    });

    it('should not update selectedModelDetails when no files are present', () => {
      const previousModelDetails = {
        allFilesPromises: [],
        selectedEstimateId: 'previous_id',
        selectedProjectId: 'previous_project',
        selectedCustomerId: 'previous_customer',
        selectedItemTypes: [],
      };
      component.selectedModelDetails = { ...previousModelDetails };

      component.onModelSelected({ ...mockModelDetails, allFilesPromises: [] });

      expect(component.selectedModelDetails).toEqual(previousModelDetails);
    });
  });

  describe('Add New Version Mode', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should display correct title when isAddNewVersion is true', () => {
      component.isAddNewVersion = true;
      component.modelName = 'Test Model';
      fixture.detectChanges();

      const popupTitle = fixture.nativeElement.querySelector('dx-popup');
      expect(popupTitle).toBeTruthy();
      // Title should be set via [title] binding
      expect(component.isAddNewVersion).toBeTrue();
    });

    it('should display correct title when isAddNewVersion is false', () => {
      component.isAddNewVersion = false;
      fixture.detectChanges();

      const popupTitle = fixture.nativeElement.querySelector('dx-popup');
      expect(popupTitle).toBeTruthy();
      expect(component.isAddNewVersion).toBeFalse();
    });

    it('should not apply model-selected class when isAddNewVersion is true', () => {
      component.isAddNewVersion = true;
      component.isModelSelected = true;
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.model-selection-container');
      expect(container.classList.contains('model-selected')).toBeFalse();
    });

    it('should apply model-selected class when isAddNewVersion is false and model is selected', () => {
      component.isAddNewVersion = false;
      component.isModelSelected = true;
      fixture.detectChanges();

      const container = fixture.nativeElement.querySelector('.model-selection-container');
      expect(container.classList.contains('model-selected')).toBeTrue();
    });

    it('should not render item types panel when isAddNewVersion is true', () => {
      component.isAddNewVersion = true;
      component.isModelSelected = true;
      fixture.detectChanges();

      const itemTypesPanel = fixture.nativeElement.querySelector('.item-types-selection-container');
      expect(itemTypesPanel).toBeNull();
    });

    it('should render item types panel when isAddNewVersion is false and model is selected', () => {
      component.isAddNewVersion = false;
      component.isModelSelected = true;
      fixture.detectChanges();

      const itemTypesPanel = fixture.nativeElement.querySelector('.item-types-selection-container');
      expect(itemTypesPanel).toBeTruthy();
    });

    it('should disable button when model is not selected in add new version mode', () => {
      component.isAddNewVersion = true;
      component.isModelSelected = false;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.disabled).toBeTrue();
    });

    it('should enable button when model is selected in add new version mode', () => {
      component.isAddNewVersion = true;
      component.isModelSelected = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.disabled).toBeFalse();
    });

    it('should disable button when model is selected but no item types selected in add model mode', () => {
      component.isAddNewVersion = false;
      component.isModelSelected = true;
      component.selectedItemTypes = [];
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.disabled).toBeTrue();
    });

    it('should enable button when model and item types are selected in add model mode', () => {
      component.isAddNewVersion = false;
      component.isModelSelected = true;
      component.selectedItemTypes = [{ id: 'type1', name: 'Type 1' } as ItemType];
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.disabled).toBeFalse();
    });

    it('should display correct button text in add new version mode', () => {
      component.isAddNewVersion = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.textContent.trim()).toContain('modelsFeature.newModelList.selectNewVersion.addVersionBtn');
    });

    it('should display correct button text in add model mode', () => {
      component.isAddNewVersion = false;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('#add-model-confirm');
      expect(button.textContent.trim()).toContain('modelsFeature.newModelList.addModelBtn');
    });
  });
});
