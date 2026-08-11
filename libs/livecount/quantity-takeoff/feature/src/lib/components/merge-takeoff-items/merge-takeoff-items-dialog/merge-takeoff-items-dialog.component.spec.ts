import { ChangeDetectionStrategy, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MockModule, MockService } from 'ng-mocks';
import { TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  getItemTypesByIndustry,
  IMergeTargetOption,
  OriginType,
  OTHER_ITEM_TYPE,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MergeTakeoffItemsDialogComponent } from './merge-takeoff-items-dialog.component';

describe('MergeTakeoffItemsDialogComponent', () => {
  let component: MergeTakeoffItemsDialogComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsDialogComponent>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let modelsApi: ModelsApi;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let translocoService: TranslocoService;
  let selectedRowsSignal: ReturnType<typeof signal<QuantityTakeoffItem[]>>;
  let selectedEstimateIndustrySignal: ReturnType<typeof signal<Industry>>;

  /** Models resolved via ModelsApi.models$ — provide model-1 → RAC and model-2 → One Wall. */
  const mockModels = [
    { id: 'model-1', activeVersion: { name: 'RAC' } } as Model3D,
    { id: 'model-2', activeVersion: { name: 'One Wall' } } as Model3D,
  ];

  /** Active drawings resolved via DrawingsApi.allActiveDrawings — provide drawing-1 → Floor Plan. */
  const mockDrawings = [{ id: 'drawing-1', name: 'Floor Plan' } as Drawing];

  /** Reads the current value of the mergeableItems computed signal. */
  const getMergeableItems = (): IMergeTargetOption[] => {
    return component.mergeableItems();
  };

  const bravoParentRow: QuantityTakeoffItem = {
    id: 'parent-bravo',
    itemDescription: 'Bravo Item',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    jobModelId: 'model-1',
  };

  const alphaManualParentRow: QuantityTakeoffItem = {
    id: 'parent-alpha',
    itemDescription: 'Alpha Item',
    itemType: 'type',
    origin: OriginType.manual,
    estimateId: 'estimate-1',
  };

  const childRow: QuantityTakeoffItem = {
    id: 'child-1',
    itemDescription: 'Child Item',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    parentId: 'parent-bravo',
  };

  // Permutation 1: 3D items merged from a single model — subtitle is the model file name.
  const single3DModelRow: QuantityTakeoffItem = {
    id: 'parent-3d-single',
    itemDescription: '3D Single Model',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    sourceFileId: 'model-1',
  };

  // Permutation 2: 3D items merged from different models — subtitle is "Varies".
  const multi3DModelRow: QuantityTakeoffItem = {
    id: 'parent-3d-varies',
    itemDescription: '3D Multi Model',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    sourceFileId: OriginType.varies,
  };

  // Permutation 3: manual items with a single linked drawing — subtitle is the drawing name.
  const manualSingleDrawingRow: QuantityTakeoffItem = {
    id: 'parent-manual-drawing',
    itemDescription: 'Manual Single Drawing',
    itemType: 'type',
    origin: OriginType.manual,
    estimateId: 'estimate-1',
    sourceFileId: 'drawing-1',
  };

  // Permutation 4: manual items with no linked annotations — subtitle is "Custom item".
  const manualNoAnnotationRow: QuantityTakeoffItem = {
    id: 'parent-manual-empty',
    itemDescription: 'Manual No Annotation',
    itemType: 'type',
    origin: OriginType.manual,
    estimateId: 'estimate-1',
    sourceFileId: '',
  };

  // Permutation 5: a mix of manual and 3D items — subtitle is "Varies".
  const mixedOriginRow: QuantityTakeoffItem = {
    id: 'parent-mixed',
    itemDescription: 'Mixed Origin',
    itemType: 'type',
    origin: OriginType.varies,
    estimateId: 'estimate-1',
    sourceFileId: OriginType.varies,
  };

  // Permutation 6: an already-merged item resolves by its own sourceFileId (here a single model).
  const alreadyMergedRow: QuantityTakeoffItem = {
    id: 'parent-merged',
    itemDescription: 'Already Merged',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    sourceFileId: 'model-2',
  };

  // Fallback: no sourceFileId but a jobModelId — subtitle resolves from jobModelId.
  const jobModelIdFallbackRow: QuantityTakeoffItem = {
    id: 'parent-jobmodel',
    itemDescription: 'Job Model Fallback',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    jobModelId: 'model-1',
  };

  // Fallback: neither sourceFileId nor jobModelId — subtitle is "Custom item".
  const noSourceRow: QuantityTakeoffItem = {
    id: 'parent-nosource',
    itemDescription: 'No Source',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
  };

  const createComponent = () => {
    fixture = TestBed.createComponent(MergeTakeoffItemsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    selectedRowsSignal = signal<QuantityTakeoffItem[]>([]);
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      selectedRows: selectedRowsSignal,
    });
    modelsApi = MockService(ModelsApi, {
      models$: of(mockModels),
    });
    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings: signal(mockDrawings),
    });
    selectedEstimateIndustrySignal = signal<Industry>(Industry.Mechanical);
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: selectedEstimateIndustrySignal,
    });

    await TestBed.configureTestingModule({
      imports: [
        MergeTakeoffItemsDialogComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
        { provide: ModelsApi, useValue: modelsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    })
      .overrideComponent(MergeTakeoffItemsDialogComponent, {
        set: {
          changeDetection: ChangeDetectionStrategy.Default,
          imports: [CommonModule, TranslocoModule, MockModule(DxSelectBoxModule), MockModule(DxTemplateModule)],
        },
      })
      .compileComponents();

    translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
      if (key === 'quantityTakeoffFeature.mergeTakeoff.customItem') {
        return 'Custom item';
      }
      if (key === 'quantityTakeoffFeature.varies') {
        return 'Varies';
      }
      // Return the key itself for other translations
      return key;
    });
  });

  it('should create', () => {
    // Arrange / Act
    createComponent();

    // Assert
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should default selectedItemId to null, newItemDescription to empty, and newItemType to OTHER_ITEM_TYPE.id', () => {
      // Arrange / Act
      createComponent();

      // Assert
      expect(component.selectedItemId()).toBeNull();
      expect(component.newItemDescription()).toBe('');
      expect(component.newItemType()).toBe(OTHER_ITEM_TYPE.id);
    });
  });

  describe('mergeableItems', () => {
    it('should exclude rows that have a parentId', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([bravoParentRow, childRow]);

      // Assert
      expect(getMergeableItems()).toEqual([expect.objectContaining({ id: 'parent-bravo' })]);
    });

    it('should sort mergeable items alphabetically by description', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([bravoParentRow, alphaManualParentRow]);

      // Assert
      expect(getMergeableItems().map((item) => item.id)).toEqual(['parent-alpha', 'parent-bravo']);
    });

    it('should resolve subtitle to the model file name when 3D items are merged from a single model', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([single3DModelRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('RAC');
    });

    it('should resolve subtitle to "Varies" when 3D items are merged from different models', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([multi3DModelRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Varies');
    });

    it('should resolve subtitle to the drawing name when manual items link a single drawing', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([manualSingleDrawingRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Floor Plan');
    });

    it('should resolve subtitle to "Custom item" when manual items have no linked annotations', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([manualNoAnnotationRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Custom item');
    });

    it('should resolve subtitle to "Varies" when a mix of manual and 3D items are merged', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([mixedOriginRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Varies');
    });

    it('should resolve subtitle from its own sourceFileId when the item is already merged', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([alreadyMergedRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('One Wall');
    });

    it('should fall back to jobModelId when sourceFileId is absent', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([jobModelIdFallbackRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('RAC');
    });

    it('should resolve subtitle to "Custom item" when neither sourceFileId nor jobModelId is present', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([noSourceRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Custom item');
    });
  });

  describe('onItemSelected', () => {
    it('should set selectedItemId to the chosen value', () => {
      // Arrange
      createComponent();

      // Act
      component.onItemSelected({ value: 'parent-bravo' } as ValueChangedEvent);

      // Assert
      expect(component.selectedItemId()).toBe('parent-bravo');
    });

    it('should set selectedItemId to null when the event has no value', () => {
      // Arrange
      createComponent();

      // Act
      component.onItemSelected({} as ValueChangedEvent);

      // Assert
      expect(component.selectedItemId()).toBeNull();
    });
  });

  describe('merge button', () => {
    it('should be disabled while no existing item is selected', () => {
      // Arrange
      createComponent();

      // Act
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      // Assert
      expect(submitButton.nativeElement.disabled).toBe(true);
    });

    it('should be enabled once an existing item is selected', () => {
      // Arrange
      createComponent();
      component.onItemSelected({ value: 'parent-bravo' } as ValueChangedEvent);
      fixture.detectChanges();

      // Act
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      // Assert
      expect(submitButton.nativeElement.disabled).toBe(false);
    });

    it('should be disabled in "new" mode while the new item description is empty', () => {
      // Arrange
      createComponent();
      component.mergeMode.set('new');
      fixture.detectChanges();

      // Act
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      // Assert
      expect(submitButton.nativeElement.disabled).toBe(true);
    });

    it('should be disabled in "new" mode when the description is only whitespace', () => {
      // Arrange
      createComponent();
      component.mergeMode.set('new');
      component.newItemDescription.set('   ');
      fixture.detectChanges();

      // Act
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      // Assert
      expect(submitButton.nativeElement.disabled).toBe(true);
    });

    it('should be enabled in "new" mode once a description is entered', () => {
      // Arrange
      createComponent();
      component.mergeMode.set('new');
      component.newItemDescription.set('New takeoff item');
      fixture.detectChanges();

      // Act
      const submitButton = fixture.debugElement.query(By.css('#submitButton'));

      // Assert
      expect(submitButton.nativeElement.disabled).toBe(false);
    });
  });

  describe('newItemTypeOptions', () => {
    it('should list "Other" first, followed by the item types resolved for the estimate industry', () => {
      // Arrange
      createComponent();

      // Act
      const options = component.newItemTypeOptions();

      // Assert
      expect(options.map((option) => option.id)).toEqual(getItemTypesByIndustry(Industry.Mechanical, true));
      expect(options[0]).toEqual({
        id: OTHER_ITEM_TYPE.id,
        name: `quantityTakeoffFeature.itemTypes.${OTHER_ITEM_TYPE.id}`,
      });
    });
  });

  describe('onNewItemTypeSelected', () => {
    it('should set newItemType to the chosen value', () => {
      // Arrange
      createComponent();

      // Act
      component.onNewItemTypeSelected({ value: 'wall' } as ValueChangedEvent);

      // Assert
      expect(component.newItemType()).toBe('wall');
    });

    it('should fall back to OTHER_ITEM_TYPE.id when the event has no value', () => {
      // Arrange
      createComponent();

      // Act
      component.onNewItemTypeSelected({} as ValueChangedEvent);

      // Assert
      expect(component.newItemType()).toBe(OTHER_ITEM_TYPE.id);
    });
  });

  describe('mergeMode', () => {
    it('should default to "existing" with the new item description input disabled', () => {
      // Arrange / Act
      createComponent();

      // Assert
      expect(component.mergeMode()).toBe('existing');
      const descriptionInput = fixture.debugElement.query(By.css('#newItemDescriptionInput'))
        .nativeElement as HTMLInputElement;
      expect(descriptionInput.disabled).toBe(true);
    });

    it('should switch to "new" when the New item radio is selected by the user', () => {
      // Arrange
      createComponent();
      const newItemRadio = fixture.debugElement.query(By.css('#newItemRadio')).nativeElement as HTMLInputElement;

      // Act
      newItemRadio.checked = true;
      newItemRadio.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      // Assert
      expect(component.mergeMode()).toBe('new');
    });

    it('should switch back to "existing" when the Existing item radio is selected by the user', () => {
      // Arrange
      createComponent();
      component.mergeMode.set('new');
      fixture.detectChanges();
      const existingItemRadio = fixture.debugElement.query(By.css('#existingItemRadio'))
        .nativeElement as HTMLInputElement;

      // Act
      existingItemRadio.checked = true;
      existingItemRadio.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      // Assert
      expect(component.mergeMode()).toBe('existing');
    });

    it('should enable the description input when switching to "new" and disable it again when switching back to "existing"', () => {
      // Arrange
      createComponent();
      const descriptionInput = fixture.debugElement.query(By.css('#newItemDescriptionInput'))
        .nativeElement as HTMLInputElement;

      // Act
      component.mergeMode.set('new');
      fixture.detectChanges();

      // Assert
      expect(descriptionInput.disabled).toBe(false);

      // Act
      component.mergeMode.set('existing');
      fixture.detectChanges();

      // Assert
      expect(descriptionInput.disabled).toBe(true);
    });

    it('should update newItemDescription when the user types into the description input', () => {
      // Arrange
      createComponent();
      component.mergeMode.set('new');
      fixture.detectChanges();
      const descriptionInput = fixture.debugElement.query(By.css('#newItemDescriptionInput'))
        .nativeElement as HTMLInputElement;

      // Act
      descriptionInput.value = 'Typed description';
      descriptionInput.dispatchEvent(new Event('input'));

      // Assert
      expect(component.newItemDescription()).toBe('Typed description');
    });
  });

  describe('onCancel', () => {
    it('should emit close when Cancel button is clicked', () => {
      // Arrange
      createComponent();
      jest.spyOn(component.close, 'emit');
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'));

      // Act
      cancelButton.nativeElement.click();

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('onMerge', () => {
    it('should emit mergeItems with the selected existing item description and type, plus close', () => {
      // Arrange
      createComponent();
      selectedRowsSignal.set([bravoParentRow, alphaManualParentRow]);
      component.onItemSelected({ value: 'parent-bravo' } as ValueChangedEvent);
      jest.spyOn(component.mergeItems, 'emit');
      jest.spyOn(component.close, 'emit');

      // Act
      component.onMerge();

      // Assert
      expect(component.mergeItems.emit).toHaveBeenCalledWith({
        description: 'Bravo Item',
        itemType: 'type',
      });
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });

    it('should emit mergeItems with a trimmed new-item description when in "new" mode', () => {
      // Arrange
      createComponent();
      selectedRowsSignal.set([bravoParentRow]);
      component.mergeMode.set('new');
      component.newItemDescription.set('  New takeoff item  ');
      component.newItemType.set('wall');
      jest.spyOn(component.mergeItems, 'emit');

      // Act
      component.onMerge();

      // Assert
      expect(component.mergeItems.emit).toHaveBeenCalledWith({
        description: 'New takeoff item',
        itemType: 'wall',
      });
    });
  });
});
