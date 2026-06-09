import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MergePropertiesModalComponent } from './merge-properties-modal.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';

describe('MergePropertiesModalComponent', () => {
  let component: MergePropertiesModalComponent;
  let fixture: ComponentFixture<MergePropertiesModalComponent>;

  const mockActiveProperties: PropertyInfo[] = [
    {
      id: 'customProp1',
      name: 'Custom Property 1',
      type: PropertyType.LengthMeasure,
      setName: 'Set A',
      modelName: 'Model 1',
      modelId: 'model-1',
    },
    { id: 'itemDescription', name: 'Item Description', type: PropertyType.StringValue },
    { id: 'customProp3', name: 'Custom Property 3', type: PropertyType.VolumeMeasure },
  ];

  const translocoConfig = {
    langs: {
      en: {
        quantityTakeoffUi: {
          mergeProperty: {
            description: 'Select the properties below that you want to merge. Only matching property types can be merged.',
            mergedName: 'Merged name',
            cancel: 'Cancel',
            merge: 'Merge',
            propertyTypeLabels: {
              descriptive: 'Descriptive',
              count: 'Count',
              length: 'Length',
              area: 'Area',
              volume: 'Volume',
            },
          },
        },
      },
    },
    translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [MergePropertiesModalComponent, TranslocoTestingModule.forRoot(translocoConfig)],
    }).compileComponents();

    fixture = TestBed.createComponent(MergePropertiesModalComponent);
    component = fixture.componentInstance;
    component.activeColumnsList = mockActiveProperties;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit - buildMergeablePropertiesList', () => {
    it('should exclude default LiveCount properties when filtering', () => {
      // Assert
      const propertyIds = component.mergeableProperties.map((p) => p.id);
      expect(propertyIds).not.toContain('itemDescription');
      expect(propertyIds).not.toContain('itemType');
      expect(propertyIds).not.toContain('origin');
      expect(propertyIds).not.toContain('documentName');
    });

    it('should include custom properties from active list', () => {
      // Assert
      const propertyIds = component.mergeableProperties.map((p) => p.id);
      expect(propertyIds).toContain('customProp1');
      expect(propertyIds).toContain('customProp3');
    });

    it('should initialize all properties with selected as false', () => {
      // Assert
      const allUnselected = component.mergeableProperties.every((p: any) => p.selected === false);
      expect(allUnselected).toBe(true);
    });

    it('should set mergeableProperties to empty array when activeColumnsList is empty', () => {
      // Arrange
      component.activeColumnsList = [];

      // Act
      component.ngOnInit();

      // Assert
      expect(component.mergeableProperties).toEqual([]);
    });
  });

  describe('onPropertySelectionChange', () => {
    it('should toggle selected state when called', () => {
      // Arrange
      const property = component.mergeableProperties[0] as any;

      // Act
      component.onPropertySelectionChange(property);

      // Assert
      expect(property.selected).toBe(true);
    });

    it('should toggle back to false when called twice', () => {
      // Arrange
      const property = component.mergeableProperties[0] as any;

      // Act
      component.onPropertySelectionChange(property);
      component.onPropertySelectionChange(property);

      // Assert
      expect(property.selected).toBe(false);
    });
  });

  describe('getPropertyTypeLabel', () => {
    it('should render "Length" chip for LengthMeasure type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const lengthChip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Length');
      expect(lengthChip).toBeTruthy();
      expect(lengthChip.nativeElement.classList).toContain('type-length');
    });

    it('should render "Volume" chip for VolumeMeasure type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const volumeChip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Volume');
      expect(volumeChip).toBeTruthy();
      expect(volumeChip.nativeElement.classList).toContain('type-volume');
    });

    it('should return "area" for AreaMeasure type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.AreaMeasure)).toBe('area');
    });

    it('should return "count" for Count type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.Count)).toBe('count');
    });

    it('should return "descriptive" for StringValue type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.StringValue)).toBe('descriptive');
    });

    it('should return "descriptive" for undefined type', () => {
      expect(component.getPropertyTypeLabel(undefined)).toBe('descriptive');
    });
  });

  describe('onCancel', () => {
    it('should emit close when cancel button is clicked', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');

      // Act
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-outline'));
      cancelButton.nativeElement.click();

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('onMerge', () => {
    it('should not emit any event (placeholder for next sprint)', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');

      // Act
      component.onMerge();

      // Assert
      expect(component.close.emit).not.toHaveBeenCalled();
    });
  });

  describe('isMergeButtonDisabled', () => {
    it('should be true by default', () => {
      expect(component.isMergeButtonDisabled).toBe(true);
    });

    it('should render merge button as disabled', () => {
      // Assert
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      expect(mergeButton.nativeElement.disabled).toBe(true);
    });
  });
});
