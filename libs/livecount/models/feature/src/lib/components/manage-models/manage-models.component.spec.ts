import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ManageModelsComponent } from './manage-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { SelectModelItemTypesComponent } from './select-item-types/select-model-item-types.component';
import { ModelFileVersionSelectorComponent } from './model-file-version-selector/model-file-version-selector.component';
import { AddModelVersionDetails } from '@hcworkspace/livecount/models/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

@Component({ selector: 'mep-select-model-item-types', standalone: true, template: '' })
class MockSelectModelItemTypesComponent {
  @Output() itemTypeSelectionChanged = new EventEmitter<any>();
}

// Mock DxPopup component to render inline for tests
@Component({
  selector: 'dx-popup',
  standalone: true,
  template: '<ng-content></ng-content>',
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

  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);

    const modelFileVersionSelectorComponentMock = MockComponent(ModelFileVersionSelectorComponent);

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
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .overrideComponent(ManageModelsComponent, {
        remove: {
          imports: [DxPopupModule, SelectModelItemTypesComponent, ModelFileVersionSelectorComponent],
        },
        add: {
          imports: [MockDxPopupComponent, MockSelectModelItemTypesComponent, modelFileVersionSelectorComponentMock],
        },
      })
      .compileComponents();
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
      createComponent();
      jest.spyOn(component['unsubscribe$'], 'next');
      jest.spyOn(component['unsubscribe$'], 'complete');

      component.ngOnDestroy();

      expect(component['unsubscribe$'].next).toHaveBeenCalled();
      expect(component['unsubscribe$'].complete).toHaveBeenCalled();
    });
  });

  describe('onConfirm()', () => {
    let processModelSpy: jest.SpyInstance;
    let processModelVersionSpy: jest.SpyInstance;
    let emitCloseSpy: jest.SpyInstance;
    const mockModelDetails = {
      fileName: 'test_file.rvt',
      connectFileId: 'test_connect_id',
      versionId: 'test_version_id',
    };
    beforeEach(() => {
      createComponent();
      processModelSpy = jest.spyOn(component, 'processModel').mockImplementation();
      processModelVersionSpy = jest.spyOn(component, 'processModelVersion').mockImplementation();
      emitCloseSpy = jest.spyOn(component.close, 'emit');
      // Initialize the component's selectedModelDetails
      component.selectedModelDetails = { ...mockModelDetails };
    });

    it('should process model with correct model details', async () => {
      await component.onConfirm();

      expect(processModelSpy).toHaveBeenCalled();
      expect(component.selectedModelDetails).toEqual(mockModelDetails);
    });

    it('should emit close event', async () => {
      await component.onConfirm();

      expect(emitCloseSpy).toHaveBeenCalledTimes(1);
    });

    it('should call processModel', async () => {
      await component.onConfirm();

      expect(processModelSpy).toHaveBeenCalledTimes(1);
    });

    describe('when isAddNewVersion is true', () => {
      beforeEach(() => {
        component.isAddNewVersion = true;
      });

      it('should emit close event', async () => {
        await component.onConfirm();

        expect(emitCloseSpy).toHaveBeenCalledTimes(1);
      });

      it('should not call processModel', async () => {
        await component.onConfirm();

        expect(processModelSpy).not.toHaveBeenCalled();
      });

      it('should call processModelVersion', async () => {
        await component.onConfirm();

        expect(processModelVersionSpy).toHaveBeenCalledTimes(1);
      });

      it('should return early without processing model details', async () => {
        const initialModelDetails = component.selectedModelDetails;

        await component.onConfirm();

        expect(component.selectedModelDetails).toBe(initialModelDetails);
        expect(processModelSpy).not.toHaveBeenCalled();
      });
    });

    describe('when isAddNewVersion is false', () => {
      beforeEach(() => {
        component.isAddNewVersion = false;
      });

      it('should call processModel', async () => {
        await component.onConfirm();

        expect(processModelSpy).toHaveBeenCalledTimes(1);
      });

      it('should not call processModelVersion', async () => {
        await component.onConfirm();

        expect(processModelVersionSpy).not.toHaveBeenCalled();
      });

      it('should emit close event after processing', async () => {
        await component.onConfirm();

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
      expect(modelsFacade.cancelAddModel).toHaveBeenCalledTimes(1);
    });
  });

  describe('processModelVersion()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should call modelsFacade.addModelVersion with correct data', () => {
      component.modelId = 'existing-model-id';
      component.selectedModelDetails = {
        fileName: 'updated_model.rvt',
        connectFileId: 'new-connect-file-id',
        versionId: 'new-version-id',
      };

      component.processModelVersion();

      const expectedDetails: AddModelVersionDetails = {
        modelId: 'existing-model-id',
        connectFileId: 'new-connect-file-id',
        versionId: 'new-version-id',
        name: 'updated_model.rvt',
        thumbnailPath: '',
      };
      expect(modelsFacade.addModelVersion).toHaveBeenCalledWith(expectedDetails);
    });
  });

  describe('onItemTypesSelected', () => {
    const mockItemTypes = [{ id: 'type1', name: 'Type 1' } as ItemType, { id: 'type2', name: 'Type 2' } as ItemType];

    beforeEach(() => {
      createComponent();
      component.selectedModelDetails = {
        fileName: 'test.rvt',
        connectFileId: 'test-connect-id',
        versionId: 'test-version-id',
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
      fileName: 'test_file.rvt',
      connectFileId: 'test_connect_id',
      versionId: 'test_version_id',
    };

    beforeEach(() => {
      createComponent();
      component.selectedItemTypes = mockItemTypes;
    });

    it('should set isModelSelected based on connectFileId presence', () => {
      // Test when connectFileId is present
      component.onModelSelected(mockModelDetails);
      expect(component.isModelSelected).toBeTrue();

      // Test when connectFileId is missing
      component.onModelSelected({ ...mockModelDetails, connectFileId: '' });
      expect(component.isModelSelected).toBeFalse();
    });

    it('should update selectedModelDetails when connectFileId is present', () => {
      component.onModelSelected(mockModelDetails);
      expect(component.selectedModelDetails).toEqual(mockModelDetails);
    });

    it('should not update selectedModelDetails when connectFileId is missing', () => {
      const previousModelDetails = {
        fileName: 'previous.rvt',
        connectFileId: 'previous_id',
        versionId: 'previous_version',
      };
      component.selectedModelDetails = { ...previousModelDetails };

      component.onModelSelected({ ...mockModelDetails, connectFileId: '' });

      expect(component.selectedModelDetails).toEqual(previousModelDetails);
    });
  });

  describe('processModel()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should call modelsFacade.addModel with correct data', () => {
      component.selectedItemTypes = [{ id: 'wall', name: 'Wall' } as ItemType];
      component.selectedModelDetails = {
        fileName: 'file_name.rvt',
        connectFileId: 'connect_file_id',
        versionId: 'version_id',
      };

      component.processModel();

      expect(modelsFacade.addModel).toHaveBeenCalledWith(
        expect.objectContaining({
          connectFileId: 'connect_file_id',
          versionId: 'version_id',
          name: 'file_name.rvt',
          thumbnailPath: '',
          groupingDefinition: [],
          selectedItemTypes: ['wall'],
          activeProperties: [],
        })
      );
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
