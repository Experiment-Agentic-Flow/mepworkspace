import { ChangeDetectionStrategy, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MockModule, MockService } from 'ng-mocks';
import { TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TakeoffItemGridColumnDefinition } from '../../takeoff-item-grid/configuration/takeoff-item-grid-column-definition';
import { StateService } from '../../../application-services/state.service';
import { MergeTakeoffItemsDialogComponent } from './merge-takeoff-items-dialog.component';

describe('MergeTakeoffItemsDialogComponent', () => {
  let component: MergeTakeoffItemsDialogComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsDialogComponent>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition;
  let stateService: StateService;
  let translocoService: TranslocoService;

  const bravoParentRow: QuantityTakeoffItem = {
    id: 'parent-bravo',
    itemDescription: 'Bravo Item',
    itemType: 'type',
    origin: OriginType.model3D,
    estimateId: 'estimate-1',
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

    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      selectedRows: jest.fn().mockReturnValue([]) as unknown as QuantityTakeoffManagerFacade['selectedRows'],
    });
    takeoffItemGridColumnDefinition = MockService(TakeoffItemGridColumnDefinition, {
      documentName: {
        calculateDisplayValue: jest.fn().mockReturnValue('Model A'),
      } as unknown as TakeoffItemGridColumnDefinition['documentName'],
    });
    stateService = MockService(StateService, {
      getAllDocumentNames: jest.fn().mockReturnValue([]),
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
        { provide: TakeoffItemGridColumnDefinition, useValue: takeoffItemGridColumnDefinition },
        { provide: StateService, useValue: stateService },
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
    jest.spyOn(translocoService, 'translate').mockReturnValue('Custom item');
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
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([bravoParentRow, childRow]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(result).toEqual([expect.objectContaining({ id: 'parent-bravo' })]);
    });

    it('should sort mergeable items alphabetically by description', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([bravoParentRow, alphaManualParentRow]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(result.map((item) => item.id)).toEqual(['parent-alpha', 'parent-bravo']);
    });

    it('should resolve subtitle as the translated "Custom item" text for manual origin rows', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([alphaManualParentRow]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.mergeTakeoff.customItem');
      expect(result[0].subtitle).toBe('Custom item');
    });

    it('should resolve subtitle via the document name column definition for non-manual origin rows', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([bravoParentRow]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(takeoffItemGridColumnDefinition.documentName.calculateDisplayValue).toHaveBeenCalledWith(bravoParentRow);
      expect(result[0].subtitle).toBe('Model A');
    });

    it('should return an empty subtitle when the document name column has no calculateDisplayValue function', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([bravoParentRow]);
      (takeoffItemGridColumnDefinition.documentName as { calculateDisplayValue?: unknown }).calculateDisplayValue =
        undefined;
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(result[0].subtitle).toBe('');
    });

    it('should resolve subtitle via the generated model name instead of "Varies" when jobModelId is present', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([variesParentRow]);
      (stateService.getAllDocumentNames as jest.Mock).mockReturnValue([{ id: 'model-99', name: 'Generated Model A' }]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(result[0].subtitle).toBe('Generated Model A');
      expect(takeoffItemGridColumnDefinition.documentName.calculateDisplayValue).not.toHaveBeenCalled();
    });

    it('should fall back to the document name column when jobModelId does not resolve to a known document', () => {
      // Arrange
      (quantityTakeoffManagerFacade.selectedRows as jest.Mock).mockReturnValue([variesParentRow]);
      (stateService.getAllDocumentNames as jest.Mock).mockReturnValue([]);
      createComponent();

      // Act
      const result = component.mergeableItems();

      // Assert
      expect(takeoffItemGridColumnDefinition.documentName.calculateDisplayValue).toHaveBeenCalledWith(variesParentRow);
      expect(result[0].subtitle).toBe('Model A');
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

