import { ChangeDetectionStrategy, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MockModule, MockService } from 'ng-mocks';
import { TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { IMergedTakeoffItem } from './merge-takeoff-items-dialog.model';
import { MergeTakeoffItemsDialogComponent } from './merge-takeoff-items-dialog.component';

describe('MergeTakeoffItemsDialogComponent', () => {
  let component: MergeTakeoffItemsDialogComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsDialogComponent>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let modelsApi: ModelsApi;
  let translocoService: TranslocoService;
  let selectedRowsSignal: ReturnType<typeof signal<QuantityTakeoffItem[]>>;

  /** Reads the current value of the mergeableItems computed signal. */
  const getMergeableItems = (): IMergedTakeoffItem[] => {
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

  const model3DParentRow: QuantityTakeoffItem = {
    id: 'parent-model3d',
    itemDescription: 'Model3D Item',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
    jobModelId: 'model-1',
  };

  const variesParentRow: QuantityTakeoffItem = {
    id: 'parent-varies',
    itemDescription: 'Varies Item',
    itemType: 'type',
    origin: OriginType.varies,
    estimateId: 'estimate-1',
    jobModelId: 'model-99',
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
      models$: of([{ id: 'model-1', activeVersion: { name: 'Model One' } } as Model3D]),
    });

    await TestBed.configureTestingModule({
      imports: [
        MergeTakeoffItemsDialogComponent,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
        { provide: ModelsApi, useValue: modelsApi },
      ],
    })
      .overrideComponent(MergeTakeoffItemsDialogComponent, {
        set: {
          changeDetection: ChangeDetectionStrategy.Default,
          imports: [
            CommonModule,
            ReactiveFormsModule,
            TranslocoModule,
            MockModule(DxSelectBoxModule),
            MockModule(DxTemplateModule),
          ],
        },
      })
      .compileComponents();

    translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
      if (key === 'quantityTakeoffFeature.mergeTakeoff.customItem') {
        return 'Custom item';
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

  describe('mergeableItems', () => {
    it('should exclude rows that have a parentId', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([bravoParentRow, childRow]);

      // Assert
      expect(getMergeableItems()).toEqual([expect.objectContaining({ id: 'parent-bravo' })]);
    });

    it('should include estimateId, itemType, propertyOverrides, and claimedElements for merge operations', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([bravoParentRow]);

      // Assert
      expect(getMergeableItems()[0]).toMatchObject({
        id: 'parent-bravo',
        estimateId: 'estimate-1',
        itemType: 'type',
        propertyOverrides: [],
        claimedElements: [],
      });
    });

    it('should sort mergeable items alphabetically by description', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([bravoParentRow, alphaManualParentRow]);

      // Assert
      expect(getMergeableItems().map((item) => item.id)).toEqual(['parent-alpha', 'parent-bravo']);
    });

    it('should resolve subtitle as the translated "Custom item" text for manual origin rows', () => {
      // Arrange
      createComponent();

      // Act
      selectedRowsSignal.set([alphaManualParentRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Custom item');
    });

    it('should resolve subtitle via the model name resolved from ModelsApi for 3D model origin rows', () => {
      // Arrange
      modelsApi.models$ = of([{ id: 'model-1', activeVersion: { name: 'Model One' } } as Model3D]);
      createComponent();

      // Act
      selectedRowsSignal.set([model3DParentRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Model One');
    });

    it('should resolve subtitle via the generated model name instead of "Varies" when jobModelId is present on a varies-origin row', () => {
      // Arrange
      modelsApi.models$ = of([{ id: 'model-99', activeVersion: { name: 'Generated Model 99' } } as Model3D]);
      createComponent();

      // Act
      selectedRowsSignal.set([variesParentRow]);

      // Assert
      expect(getMergeableItems()[0].subtitle).toBe('Generated Model 99');
    });
  });

  describe('onItemSelected', () => {
    it('should set selectedItemId to the chosen value', () => {
      // Arrange
      createComponent();

      // Act
      component.onItemSelected({ value: 'parent-bravo' } as ValueChangedEvent);

      // Assert
      expect(component.selectedItemId.value).toBe('parent-bravo');
    });

    it('should set selectedItemId to null when the event has no value', () => {
      // Arrange
      createComponent();

      // Act
      component.onItemSelected({} as ValueChangedEvent);

      // Assert
      expect(component.selectedItemId.value).toBeNull();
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
    it('should emit close, same as Cancel, since merge is not yet implemented', () => {
      // Arrange
      createComponent();
      jest.spyOn(component.close, 'emit');

      // Act
      component.onMerge();

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });
});

