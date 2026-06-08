import { ComponentFixture, TestBed } from '@angular/core/testing';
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

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        MergePropertiesModalComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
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
    it('should return "length" for LengthMeasure type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.LengthMeasure)).toBe('length');
    });

    it('should return "area" for AreaMeasure type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.AreaMeasure)).toBe('area');
    });

    it('should return "volume" for VolumeMeasure type', () => {
      expect(component.getPropertyTypeLabel(PropertyType.VolumeMeasure)).toBe('volume');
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
    it('should emit mergePropertiesModalClosed when called', () => {
      // Arrange
      jest.spyOn(component.mergePropertiesModalClosed, 'emit');

      // Act
      component.onCancel();

      // Assert
      expect(component.mergePropertiesModalClosed.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('onMerge', () => {
    it('should not emit any event (placeholder for next sprint)', () => {
      // Arrange
      jest.spyOn(component.mergePropertiesModalClosed, 'emit');

      // Act
      component.onMerge();

      // Assert
      expect(component.mergePropertiesModalClosed.emit).not.toHaveBeenCalled();
    });
  });

  describe('isMergeButtonDisabled', () => {
    it('should be true by default', () => {
      expect(component.isMergeButtonDisabled).toBe(true);
    });
  });
});
