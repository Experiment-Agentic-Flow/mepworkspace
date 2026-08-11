import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MergePropertiesModalComponent } from './merge-properties-modal.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import { MockModule } from 'ng-mocks';
import { NgClass } from '@angular/common';
import { DxScrollViewModule, DxTextBoxModule, DxTooltipModule } from 'devextreme-angular';

describe('MergePropertiesModalComponent', () => {
  let component: MergePropertiesModalComponent;
  let fixture: ComponentFixture<MergePropertiesModalComponent>;

  const mockActiveProperties: PropertyInfo[] = [
    {
      id: 'propLength',
      name: 'Length Prop',
      type: PropertyType.LengthMeasure,
      setName: 'Set A',
      modelName: 'Model 1',
      modelId: 'model-1',
    },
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
            description:
              'Select the properties below that you want to merge. Only matching property types can be merged.',
            mergedName: 'Merged name',
            cancel: 'Cancel',
            merge: 'Merge',
            propertyNameRequired: 'Property name is required',
            customPropertyTooltip: 'Custom property',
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
          imports: [
            NgClass,
            TranslocoModule,
            MockModule(DxScrollViewModule),
            MockModule(DxTextBoxModule),
            MockModule(DxTooltipModule),
          ],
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

  describe('Initial Template State', () => {
    it('should render all mergeable properties with checkboxes unchecked and enabled', () => {
      // Assert via the DOM checkboxes
      const checkboxes = fixture.debugElement.queryAll(By.css('input[type="checkbox"]'));
      expect(checkboxes.length).toBeGreaterThan(0);
      checkboxes.forEach((cb) => {
        expect(cb.nativeElement.checked).toBe(false);
        expect(cb.nativeElement.disabled).toBe(false);
      });
    });

    it('should exclude default LiveCount properties and only render non-excluded ones in the DOM', () => {
      // Assert via rendered property names in the DOM
      const propertyNames = fixture.debugElement
        .queryAll(By.css('.property-name'))
        .map((el) => el.nativeElement.textContent.trim());

      expect(propertyNames).not.toContain('Item Description');
      expect(propertyNames).not.toContain('Item Type');
      expect(propertyNames).not.toContain('Origin');
      expect(propertyNames).not.toContain('Document Name');

      expect(propertyNames).toContain('Length Prop');
      expect(propertyNames).toContain('Area Prop');
      expect(propertyNames).toContain('Volume Prop');
      expect(propertyNames).toContain('Count Prop');
      expect(propertyNames).toContain('Descriptive Prop');
    });

    it('should exclude merged properties from the mergeable list', () => {
      // Arrange
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'prop1', name: 'Regular Prop', type: PropertyType.LengthMeasure },
        { id: 'prop2', name: 'Merged Prop', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Merged },
        { id: 'prop3', name: 'Another Prop', type: PropertyType.AreaMeasure, propertyOrigin: PropertyOrigin.Model3D },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      const propertyNames = fixture.debugElement
        .queryAll(By.css('.property-name'))
        .map((el) => el.nativeElement.textContent.trim());

      expect(propertyNames).toContain('Regular Prop');
      expect(propertyNames).toContain('Another Prop');
      expect(propertyNames).not.toContain('Merged Prop');
    });

    it('should have the merged name input disabled and empty by default in the template', () => {
      const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input')).componentInstance;
      expect(mergedNameInput.disabled).toBe(true);
      expect(mergedNameInput.value).toBe('');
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
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propUndefined', name: 'Unknown Prop', type: undefined as unknown as PropertyType },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      const typeChips = fixture.debugElement.queryAll(By.css('.type-chip'));
      const chip = typeChips.find((el) => el.nativeElement.textContent.trim() === 'Descriptive');
      expect(chip).toBeTruthy();
      expect(chip.nativeElement.classList).toContain('type-descriptive');
    });
  });

  describe('isCustomProperty', () => {
    it('should return true for a property with Custom origin', () => {
      expect(component.isCustomProperty({ id: 'p1', name: 'p1', propertyOrigin: PropertyOrigin.Custom })).toBe(true);
    });

    it('should return false for a property with a non-Custom origin', () => {
      expect(component.isCustomProperty({ id: 'p1', name: 'p1', propertyOrigin: PropertyOrigin.Model3D })).toBe(false);
    });

    it('should render the custom-property-icon for custom properties in the DOM', () => {
      // Arrange
      fixture.componentRef.setInput('activeColumnsList', [
        {
          id: 'propCustom',
          name: 'Custom Prop',
          type: PropertyType.StringValue,
          propertyOrigin: PropertyOrigin.Custom,
        },
        { id: 'propModel', name: 'Model Prop', type: PropertyType.StringValue, propertyOrigin: PropertyOrigin.Model3D },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      const rows = fixture.debugElement.queryAll(By.css('.property-row'));
      expect(rows[0].query(By.css('.custom-property-icon'))).toBeTruthy();
      expect(rows[1].query(By.css('.custom-property-icon'))).toBeNull();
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
    it('should emit merge with the merged name and selected properties when merge button is clicked and button is enabled', () => {
      // Arrange
      jest.spyOn(component.merge, 'emit');
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Act
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      mergeButton.triggerEventHandler('click', null);

      // Assert
      expect(component.merge.emit).toHaveBeenCalledTimes(1);
    });

    it('should emit selectedProperties as plain PropertyInfo objects without the internal selected/disabled signals', () => {
      // Arrange
      jest.spyOn(component.merge, 'emit');
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Act
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      mergeButton.triggerEventHandler('click', null);

      // Assert
      const emittedEvent = (component.merge.emit as jest.Mock).mock.calls[0][0];
      emittedEvent.selectedProperties.forEach((property: object) => {
        expect(Object.keys(property)).not.toContain('selected');
        expect(Object.keys(property)).not.toContain('disabled');
      });
    });

    it('should emit selectedProperties in the order they were selected, not declaration order', () => {
      // Arrange
      jest.spyOn(component.merge, 'emit');
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        { id: 'propLength3', name: 'Length Prop 3', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Select in reverse order: propLength3, then propLength1
      fixture.debugElement.query(By.css('#merge-checkbox-propLength3')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Act
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      mergeButton.triggerEventHandler('click', null);

      // Assert
      expect(component.merge.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          selectedProperties: [
            expect.objectContaining({ id: 'propLength3' }),
            expect.objectContaining({ id: 'propLength1' }),
          ],
        })
      );
    });

    it('should drop a deselected property from selectedProperties while keeping remaining order', () => {
      // Arrange
      jest.spyOn(component.merge, 'emit');
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        { id: 'propLength3', name: 'Length Prop 3', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Select propLength2, propLength3, propLength1, then deselect propLength2
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength3')).triggerEventHandler('change', {});
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Act
      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      mergeButton.triggerEventHandler('click', null);

      // Assert
      expect(component.merge.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          selectedProperties: [
            expect.objectContaining({ id: 'propLength3' }),
            expect.objectContaining({ id: 'propLength1' }),
          ],
        })
      );
    });
  });

  describe('mergedName stability on deselect', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        { id: 'propLength3', name: 'Length Prop 3', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();
    });

    it('should keep mergedName unchanged when the first-selected property is deselected while others remain selected', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();
      expect(component.mergedName()).toBe('Length Prop 1');

      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();

      expect(component.mergedName()).toBe('Length Prop 1');
    });

    it('should keep mergedName unchanged when a non-anchor property is deselected', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();
      expect(component.mergedName()).toBe('Length Prop 1');

      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      expect(component.mergedName()).toBe('Length Prop 1');
    });

    it('should clear mergedName once every selected property is deselected', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();
      expect(component.mergedName()).toBe('Length Prop 1');

      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.detectChanges();

      expect(component.mergedName()).toBe('');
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

  describe('Merged Name Input', () => {
    it('should have the merged name input disabled by default in the template', () => {
      // Query the DevExtreme text box from the DOM
      const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input'));

      // Assert that the disabled binding applied correctly to the component
      expect(mergedNameInput.componentInstance.disabled).toBe(true);
    });

    it('should have an empty string as the default value in the template', () => {
      // Query the DevExtreme text box from the DOM
      const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input'));

      // Assert that the value binding applied correctly to the component
      expect(mergedNameInput.componentInstance.value).toBe('');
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
      expect(
        component
          .mergeableProperties()
          .find((p) => p.id === propertyId)!
          .selected()
      ).toBe(true);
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

  describe('onMergedNameChange', () => {
    it('should update mergedName when valueChange fires on merged name input', () => {
      const textBox = fixture.debugElement.query(By.css('dx-text-box'));
      textBox.triggerEventHandler('valueChange', 'Custom Name');
      expect(component.mergedName()).toBe('Custom Name');
    });

    it('should enable merge button when 2 properties are selected and name is non-empty', () => {
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      // Select 2 properties so selectedCount = 2
      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Now change the name to a non-empty value — merge button should enable
      const textBox = fixture.debugElement.query(By.css('dx-text-box'));
      textBox.triggerEventHandler('valueChange', 'New Name');
      fixture.detectChanges();

      expect(component.isMergeButtonDisabled()).toBe(false);
    });

    it('should disable merge button when name is cleared even with 2 selections', () => {
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Clear name
      const textBox = fixture.debugElement.query(By.css('dx-text-box'));
      textBox.triggerEventHandler('valueChange', '');
      fixture.detectChanges();

      expect(component.isMergeButtonDisabled()).toBe(true);
    });
  });

  describe('Template Interactions (Property Selection)', () => {
    describe('when first property is selected', () => {
      it('should enable the merged name input and set its value to the selected property name', () => {
        // Arrange
        const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));

        // Act
        checkbox.triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert against the DxTextBox component in the template
        const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input')).componentInstance;
        expect(mergedNameInput.disabled).toBe(false);
        expect(mergedNameInput.value).toBe('Length Prop');
      });

      it('should keep the Merge button disabled when only one property is checked', () => {
        // Arrange
        const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));

        // Act
        checkbox.triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert against the actual DOM button
        const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
        expect(mergeButton.nativeElement.disabled).toBe(true);
      });

      it('should disable checkboxes and apply .disabled-row class for properties with mismatched types', () => {
        // Arrange
        const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));

        // Act
        checkbox.triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert area and volume checkboxes are disabled in the DOM
        const areaCheckbox = fixture.debugElement.query(By.css('#merge-checkbox-propArea'));
        const volumeCheckbox = fixture.debugElement.query(By.css('#merge-checkbox-propVolume'));
        expect(areaCheckbox.nativeElement.disabled).toBe(true);
        expect(volumeCheckbox.nativeElement.disabled).toBe(true);

        // Assert visual class is applied to rows
        const disabledRows = fixture.debugElement.queryAll(By.css('.disabled-row'));
        expect(disabledRows.length).toBeGreaterThan(0);
      });

      it('should not disable checkboxes for properties with matching types in the DOM', () => {
        // Arrange
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        fixture.detectChanges();

        const firstCheckbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength1'));

        // Act
        firstCheckbox.triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert
        const secondCheckbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength2'));
        expect(secondCheckbox.nativeElement.disabled).toBe(false);
      });
    });

    describe('when second property of same type is selected', () => {
      beforeEach(() => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        fixture.detectChanges();
      });

      it('should enable the Merge button when two properties are checked', () => {
        // Act
        fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
        fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert against the actual DOM button
        const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
        expect(mergeButton.nativeElement.disabled).toBe(false);
      });

      it('should not change the merged name input value when selecting additional properties', () => {
        // Act
        fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
        fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert against the DxTextBox component in the template
        const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input')).componentInstance;
        expect(mergedNameInput.value).toBe('Length Prop 1');
      });
    });

    describe('when deselecting from 2+ selections down to 1', () => {
      beforeEach(() => {
        fixture.componentRef.setInput('activeColumnsList', [
          { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
          { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
        ]);
        component.ngOnInit();
        fixture.detectChanges();

        // Check both
        fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
        fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
        fixture.detectChanges();
      });

      it('should keep the merged name input unchanged when deselecting leaving one still selected', () => {
        // Act - Deselect second
        fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert
        const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input')).componentInstance;
        expect(mergedNameInput.value).toBe('Length Prop 1');
      });

      it('should disable the Merge button in the DOM when selections drop below 2', () => {
        // Act - Deselect second
        fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
        fixture.detectChanges();

        // Assert
        const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
        expect(mergeButton.nativeElement.disabled).toBe(true);
      });
    });

    describe('when all properties are deselected', () => {
      beforeEach(() => {
        const checkbox = fixture.debugElement.query(By.css('#merge-checkbox-propLength'));
        checkbox.triggerEventHandler('change', {}); // Select
        fixture.detectChanges();
        checkbox.triggerEventHandler('change', {}); // Deselect
        fixture.detectChanges();
      });

      it('should reset and disable the merged name input in the template', () => {
        const mergedNameInput = fixture.debugElement.query(By.css('dx-text-box.merged-name-input')).componentInstance;
        expect(mergedNameInput.value).toBe('');
        expect(mergedNameInput.disabled).toBe(true);
      });

      it('should ensure the Merge button is disabled in the template', () => {
        const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
        expect(mergeButton.nativeElement.disabled).toBe(true);
      });

      it('should remove .disabled-row classes and enable all DOM checkboxes', () => {
        // Assert no rows have the disabled class
        const disabledRows = fixture.debugElement.queryAll(By.css('.disabled-row'));
        expect(disabledRows.length).toBe(0);

        // Assert all checkboxes are re-enabled
        const checkboxes = fixture.debugElement.queryAll(By.css('input[type="checkbox"]'));
        checkboxes.forEach((cb) => {
          expect(cb.nativeElement.disabled).toBe(false);
        });
      });
    });
  });

  describe('Merged Name Validation', () => {
    it('should have theme-input-required-asterisk class on the merged-name label', () => {
      const label = fixture.debugElement.query(By.css('.merged-name-label'));
      expect(label.nativeElement.classList).toContain('theme-input-required-asterisk');
    });

    it('showMergedNameError should return false when field is disabled (no properties selected)', () => {
      expect(component.showMergedNameError()).toBe(false);
    });

    it('showMergedNameError should return true immediately when field is enabled and value is empty', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength')).triggerEventHandler('change', {});
      component.mergedName.set('');
      expect(component.showMergedNameError()).toBe(true);
    });

    it('showMergedNameError should return false when field is enabled and value is non-empty', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength')).triggerEventHandler('change', {});
      component.mergedName.set('Some Name');
      expect(component.showMergedNameError()).toBe(false);
    });

    it('error span should be absent when no properties are selected', () => {
      fixture.detectChanges();
      const errorSpan = fixture.debugElement.query(By.css('.merged-name-error'));
      expect(errorSpan).toBeNull();
    });

    it('error span should appear immediately when field is enabled and value is empty', () => {
      fixture.debugElement.query(By.css('#merge-checkbox-propLength')).triggerEventHandler('change', {});
      component.mergedName.set('');
      fixture.detectChanges();
      const errorSpan = fixture.debugElement.query(By.css('.merged-name-error'));
      expect(errorSpan).not.toBeNull();
      expect(errorSpan.nativeElement.textContent).toContain('Property name is required');
    });

    it('wrapper should have merged-name-input-wrapper--error class when field is enabled and empty', () => {
      const wrapper = fixture.debugElement.query(By.css('.merged-name-input-wrapper'));
      expect(wrapper.nativeElement.classList).not.toContain('merged-name-input-wrapper--error');

      fixture.debugElement.query(By.css('#merge-checkbox-propLength')).triggerEventHandler('change', {});
      component.mergedName.set('');
      fixture.detectChanges();
      expect(wrapper.nativeElement.classList).toContain('merged-name-input-wrapper--error');
    });

    it('Merge button remains disabled when 2 properties selected but mergedName is empty', () => {
      fixture.componentRef.setInput('activeColumnsList', [
        { id: 'propLength1', name: 'Length Prop 1', type: PropertyType.LengthMeasure },
        { id: 'propLength2', name: 'Length Prop 2', type: PropertyType.LengthMeasure },
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      fixture.debugElement.query(By.css('#merge-checkbox-propLength1')).triggerEventHandler('change', {});
      fixture.debugElement.query(By.css('#merge-checkbox-propLength2')).triggerEventHandler('change', {});
      fixture.detectChanges();

      // Clear merged name
      component.mergedName.set('');
      const textBox = fixture.debugElement.query(By.css('dx-text-box'));
      textBox.triggerEventHandler('valueChange', '');
      fixture.detectChanges();

      const mergeButton = fixture.debugElement.query(By.css('.theme-button-primary'));
      expect(mergeButton.nativeElement.disabled).toBe(true);
    });
  });
});
