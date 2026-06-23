import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MergePropertiesModalComponent } from './merge-properties-modal.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { MockModule } from 'ng-mocks';
import { NgClass } from '@angular/common';
import { DxScrollViewModule, DxTextBoxModule } from 'devextreme-angular';

describe('MergePropertiesModalComponent', () => {
  let component: MergePropertiesModalComponent;
  let fixture: ComponentFixture<MergePropertiesModalComponent>;

  const mockActiveProperties: PropertyInfo[] = [
    { id: 'propLength', name: 'Length Prop', type: PropertyType.LengthMeasure, setName: 'Set A', modelName: 'Model 1', modelId: 'model-1' },
    { id: 'itemDescription', name: 'Item Description', type: PropertyType.StringValue },
    { id: 'itemType', name: 'Item Type', type: PropertyType.StringValue },
    { id: 'origin', name: 'Origin', type: PropertyType.StringValue },
    { id: 'documentName', name: 'Document Name', type: PropertyType.StringValue },
    { id: 'propArea', name: 'Area Prop', type: PropertyType.AreaMeasure },
    { id: 'propVolume', name: 'Volume Prop', type: PropertyType.VolumeMeasure },
    { id: 'propCount', name: 'Count Prop', type: PropertyType.Count },
    { id: 'propDescriptive', name: 'Descriptive Prop', type: PropertyType.StringValue },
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
    })
      .overrideComponent(MergePropertiesModalComponent, {
        set: {
          imports: [NgClass, TranslocoModule, MockModule(DxScrollViewModule), MockModule(DxTextBoxModule)],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MergePropertiesModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activeColumnsList', mockActiveProperties);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('buildMergeablePropertiesList', () => {
    it('should initialize all mergeable properties with selected false and disabled false', () => {
      // Assert
      component.mergeableProperties().forEach((p) => {
        expect(p.selected).toBe(false);
        expect(p.disabled).toBe(false);
      });
    });

    it('should exclude default LiveCount property ids from the list', () => {
      // Assert
      const ids = component.mergeableProperties().map((p) => p.id);
      expect(ids).not.toContain('itemDescription');
      expect(ids).not.toContain('itemType');
      expect(ids).not.toContain('origin');
      expect(ids).not.toContain('documentName');
    });

    it('should include non-excluded properties in the list', () => {
      // Assert
      const ids = component.mergeableProperties().map((p) => p.id);
      expect(ids).toContain('propLength');
      expect(ids).toContain('propArea');
      expect(ids).toContain('propVolume');
      expect(ids).toContain('propCount');
      expect(ids).toContain('propDescriptive');
    });
  });

  describe('getPropertyTypeLabel', () => {
    it('should render "Length" chip with type-length class for LengthMeasure type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Length');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-length');
    });

    it('should render "Area" chip with type-area class for AreaMeasure type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Area');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-area');
    });

    it('should render "Volume" chip with type-volume class for VolumeMeasure type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Volume');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-volume');
    });

    it('should render "Count" chip with type-count class for Count type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Count');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-count');
    });

    it('should render "Descriptive" chip with type-descriptive class for StringValue type property', () => {
      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Descriptive');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-descriptive');
    });

    it('should render "Descriptive" chip with type-descriptive class when property type is undefined', () => {
      // Arrange
      fixture.componentRef.setInput('activeColumnsList', [{ id: 'propUndefined', name: 'Unknown Prop', type: undefined as unknown as PropertyType }]);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Descriptive');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-descriptive');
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
    it('should emit close when merge button is clicked and button is enabled', () => {
      // Arrange
      jest.spyOn(component.close, 'emit');
      component.isMergeButtonDisabled.set(false);
      fixture.detectChanges();

      // Act
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      mergeButton.triggerEventHandler('click', null);

      // Assert
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('isMergeButtonDisabled', () => {
    it('should be true by default', () => {
      expect(component.isMergeButtonDisabled()).toBe(true);
    });

    it('should render merge button as disabled', () => {
      // Assert
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      expect(mergeButton.nativeElement.disabled).toBe(true);
    });
  });

  describe('isMergedNameDisabled', () => {
    it('should be true by default when no properties are selected', () => {
      expect(component.isMergedNameDisabled()).toBe(true);
    });
  });

  describe('mergedName', () => {
    it('should be empty string by default', () => {
      expect(component.mergedName()).toBe('');
    });
  });

  describe('template rendering', () => {
    it('should render a property row for each mergeable property', () => {
      // Assert
      const rows = fixture.debugElement.queryAll(By.css('.property-row'));
      expect(rows.length).toBe(5);
    });

    it('should not render a row for excluded default LiveCount properties', () => {
      // Assert
      const propertyNames = fixture.debugElement.queryAll(By.css('.property-name'));
      const renderedNames = propertyNames.map((el) => el.nativeElement.textContent.trim());
      expect(renderedNames).not.toContain('Item Description');
      expect(renderedNames).not.toContain('Item Type');
      expect(renderedNames).not.toContain('Origin');
      expect(renderedNames).not.toContain('Document Name');
    });

    it('should render property name text in each row', () => {
      // Assert
      const propertyNames = fixture.debugElement.queryAll(By.css('.property-name'));
      expect(propertyNames[0].nativeElement.textContent.trim()).toBe('Length Prop');
    });

    it('should render set-chip when setName is present on a property', () => {
      // Assert
      const setChips = fixture.debugElement.queryAll(By.css('.set-chip'));
      expect(setChips.length).toBe(1);
      expect(setChips[0].nativeElement.textContent.trim()).toBe('Set A');
    });

    it('should not render set-chip when setName is absent on a property', () => {
      // Assert — last row has no setName
      const rows = fixture.debugElement.queryAll(By.css('.property-row'));
      const lastRow = rows[rows.length - 1];
      expect(lastRow.query(By.css('.set-chip'))).toBeNull();
    });

    it('should render model-name when modelName is present on a property', () => {
      // Assert
      const modelNames = fixture.debugElement.queryAll(By.css('.model-name'));
      expect(modelNames.length).toBe(1);
      expect(modelNames[0].nativeElement.textContent.trim()).toBe('Model 1');
    });

    it('should not render model-name when modelName is absent on a property', () => {
      // Assert — last row has no modelName
      const rows = fixture.debugElement.queryAll(By.css('.property-row'));
      const lastRow = rows[rows.length - 1];
      expect(lastRow.query(By.css('.model-name'))).toBeNull();
    });
  });

  describe('checkbox interaction', () => {
    it('should toggle property selected state when checkbox change event is triggered', () => {
      // Arrange
      const propertyId = component.mergeableProperties()[0].id;
      const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));

      // Act
      checkbox.triggerEventHandler('change', {});
      fixture.detectChanges();

      // Assert
      expect(component.mergeableProperties().find((p) => p.id === propertyId)!.selected).toBe(true);
    });

    it('should reflect checked state in DOM after property selected is toggled', () => {
      // Arrange
      const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));

      // Act
      checkbox.triggerEventHandler('change', {});
      fixture.detectChanges();

      // Assert
      expect((checkbox.nativeElement as HTMLInputElement).checked).toBe(true);
    });
  });

  describe('onPropertySelectionChange', () => {
    describe('when first property is selected', () => {
      it('should set isMergedNameDisabled to false', () => {
        const property = component.mergeableProperties()[0];
        component.onPropertySelectionChange(property);
        expect(component.isMergedNameDisabled()).toBe(false);
      });

      it('should keep isMergeButtonDisabled true when only one property is selected', () => {
        const property = component.mergeableProperties()[0];
        component.onPropertySelectionChange(property);
        expect(component.isMergeButtonDisabled()).toBe(true);
      });

      it('should set mergedName to the selected property name', () => {
        const property = component.mergeableProperties()[0]; // Length Prop
        component.onPropertySelectionChange(property);
        expect(component.mergedName()).toBe('Length Prop');
      });

      it('should disable properties with mismatched types', () => {
        const lengthProperty = component.mergeableProperties().find((p) => p.id === 'propLength')!;
        component.onPropertySelectionChange(lengthProperty);
        // Area, Volume, Count, Descriptive should be disabled
        const areaProperty = component.mergeableProperties().find((p) => p.id === 'propArea')!;
        const volumeProperty = component.mergeableProperties().find((p) => p.id === 'propVolume')!;
        const countProperty = component.mergeableProperties().find((p) => p.id === 'propCount')!;
        const descriptiveProperty = component.mergeableProperties().find((p) => p.id === 'propDescriptive')!;
        expect(areaProperty.disabled).toBe(true);
        expect(volumeProperty.disabled).toBe(true);
        expect(countProperty.disabled).toBe(true);
        expect(descriptiveProperty.disabled).toBe(true);
      });

      it('should not disable properties with matching type', () => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        const firstLength = component.mergeableProperties().find((p) => p.id === 'propLength1')!;
        component.onPropertySelectionChange(firstLength);
        const secondLength = component.mergeableProperties().find((p) => p.id === 'propLength2')!;
        expect(secondLength.disabled).toBe(false);
      });
    });

    describe('when second property of same type is selected', () => {
      it('should set isMergeButtonDisabled to false when two properties are selected', () => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        const first = component.mergeableProperties()[0];
        const second = component.mergeableProperties()[1];
        component.onPropertySelectionChange(first);
        component.onPropertySelectionChange(second);
        expect(component.isMergeButtonDisabled()).toBe(false);
      });

      it('should not change mergedName when selecting additional properties beyond the first', () => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        const first = component.mergeableProperties()[0];
        const second = component.mergeableProperties()[1];
        component.onPropertySelectionChange(first);
        component.onPropertySelectionChange(second);
        expect(component.mergedName()).toBe('Length Prop 1');
      });
    });

    describe('when deselecting from 2+ selections down to 1', () => {
      it('should keep mergedName unchanged when deselecting one property leaving one still selected', () => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        const first = component.mergeableProperties()[0];
        const second = component.mergeableProperties()[1];
        component.onPropertySelectionChange(first);
        component.onPropertySelectionChange(second);
        component.onPropertySelectionChange(second); // deselect second, leaving first still selected
        expect(component.mergedName()).toBe('Length Prop 1');
      });

      it('should set isMergeButtonDisabled back to true when below 2 selections', () => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        const first = component.mergeableProperties()[0];
        const second = component.mergeableProperties()[1];
        component.onPropertySelectionChange(first);
        component.onPropertySelectionChange(second);
        component.onPropertySelectionChange(second);
        expect(component.isMergeButtonDisabled()).toBe(true);
      });
    });

    describe('when all properties are deselected', () => {
      it('should reset mergedName to empty string', () => {
        const property = component.mergeableProperties()[0];
        component.onPropertySelectionChange(property); // select
        component.onPropertySelectionChange(property); // deselect
        expect(component.mergedName()).toBe('');
      });

      it('should set isMergedNameDisabled to true', () => {
        const property = component.mergeableProperties()[0];
        component.onPropertySelectionChange(property); // select
        component.onPropertySelectionChange(property); // deselect
        expect(component.isMergedNameDisabled()).toBe(true);
      });

      it('should set isMergeButtonDisabled to true', () => {
        const property = component.mergeableProperties()[0];
        component.onPropertySelectionChange(property); // select
        component.onPropertySelectionChange(property); // deselect
        expect(component.isMergeButtonDisabled()).toBe(true);
      });

      it('should re-enable all previously disabled properties', () => {
        const lengthProperty = component.mergeableProperties().find((p) => p.id === 'propLength')!;
        component.onPropertySelectionChange(lengthProperty); // select — disables mismatched types
        component.onPropertySelectionChange(lengthProperty); // deselect all
        component.mergeableProperties().forEach((p) => {
          expect(p.disabled).toBe(false);
        });
      });
    });
  });
});
