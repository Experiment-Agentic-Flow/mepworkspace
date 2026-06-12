import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, provideZoneChangeDetection } from '@angular/core';
import { AddCustomPropertyComponent } from './add-custom-property.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';

describe('AddCustomPropertyComponent', () => {
  let component: AddCustomPropertyComponent;
  let fixture: ComponentFixture<AddCustomPropertyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AddCustomPropertyComponent,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    })
      .overrideComponent(AddCustomPropertyComponent, {
        set: {
          changeDetection: ChangeDetectionStrategy.Default,
          imports: [CommonModule, ReactiveFormsModule, TranslocoModule, MockModule(DxSelectBoxModule), MockModule(DxTemplateModule)],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AddCustomPropertyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty property name control', () => {
      expect(component.propertyNameControl.value).toBe('');
    });

    it('should have descriptive as default selected type', () => {
      expect(component.selectedType).toBe(PropertyType.StringValue);
    });

    it('should have five type options', () => {
      expect(component.typeOptions.length).toBe(5);
      expect(component.typeOptions.map((o) => o.key)).toEqual([
        PropertyType.StringValue,
        PropertyType.AreaMeasure,
        PropertyType.Count,
        PropertyType.LengthMeasure,
        PropertyType.VolumeMeasure,
      ]);
    });
  });

  describe('propertyNameControl validation', () => {
    it('should be invalid when empty', () => {
      component.propertyNameControl.setValue('');
      expect(component.propertyNameControl.invalid).toBe(true);
    });

    it('should be valid with a normal name', () => {
      component.propertyNameControl.setValue('Wall Height');
      expect(component.propertyNameControl.valid).toBe(true);
    });

    it('should be valid with any characters including commas', () => {
      component.propertyNameControl.setValue('Wall,Height');
      expect(component.propertyNameControl.valid).toBe(true);
    });
  });

  describe('onTypeChanged', () => {
    it('should update selectedType to AreaMeasure', () => {
      component.onTypeChanged({ value: PropertyType.AreaMeasure });
      expect(component.selectedType).toBe(PropertyType.AreaMeasure);
    });

    it('should update selectedType to LengthMeasure', () => {
      component.onTypeChanged({ value: PropertyType.LengthMeasure });
      expect(component.selectedType).toBe(PropertyType.LengthMeasure);
    });

    it('should update selectedType to VolumeMeasure', () => {
      component.onTypeChanged({ value: PropertyType.VolumeMeasure });
      expect(component.selectedType).toBe(PropertyType.VolumeMeasure);
    });

    it('should update selectedType to Count', () => {
      component.onTypeChanged({ value: PropertyType.Count });
      expect(component.selectedType).toBe(PropertyType.Count);
    });

    it('should update selectedType back to StringValue', () => {
      component.onTypeChanged({ value: PropertyType.AreaMeasure });
      component.onTypeChanged({ value: PropertyType.StringValue });
      expect(component.selectedType).toBe(PropertyType.StringValue);
    });

    it('should emit the updated type in the form payload on confirm', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Floor Area');

      component.onTypeChanged({ value: PropertyType.AreaMeasure });
      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Floor Area', type: PropertyType.AreaMeasure });
    });

    it('should reflect last selected type when changed multiple times before confirm', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Pipe Length');

      component.onTypeChanged({ value: PropertyType.AreaMeasure });
      component.onTypeChanged({ value: PropertyType.LengthMeasure });
      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Pipe Length', type: PropertyType.LengthMeasure });
    });
  });

  describe('onCancel', () => {
    it('should emit cancelled event', () => {
      const cancelSpy = jest.spyOn(component.cancelled, 'emit');
      component.onCancel();
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onConfirm', () => {
    it('should emit confirmed event with name and type index', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Wall Height');
      component.selectedType = PropertyType.AreaMeasure;

      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Wall Height', type: PropertyType.AreaMeasure });
    });

    it('should trim the property name on confirm', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('  Wall Height  ');
      component.selectedType = PropertyType.StringValue;

      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Wall Height', type: PropertyType.StringValue });
    });

    it('should emit correct type for each option', () => {
      const confirmSpy = jest.spyOn(component.confirmed, 'emit');
      component.propertyNameControl.setValue('Test');

      component.selectedType = PropertyType.StringValue;
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: PropertyType.StringValue });

      component.selectedType = PropertyType.Count;
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: PropertyType.Count });

      component.selectedType = PropertyType.VolumeMeasure;
      component.onConfirm();
      expect(confirmSpy).toHaveBeenCalledWith({ name: 'Test', type: PropertyType.VolumeMeasure });
    });
  });

  describe('template interactions', () => {
    it('should disable confirm button when property name is empty', () => {
      component.propertyNameControl.setValue('');
      fixture.detectChanges();

      const confirmBtn = fixture.debugElement.query(By.css('.confirm-btn'));
      expect(confirmBtn.nativeElement.disabled).toBe(true);
    });

    it('should enable confirm button when property name is valid', () => {
      component.propertyNameControl.setValue('Test');
      fixture.detectChanges();

      const confirmBtn = fixture.debugElement.query(By.css('.confirm-btn'));
      expect(confirmBtn.nativeElement.disabled).toBe(false);
    });

    it('should call onCancel when cancel button is clicked', () => {
      const cancelSpy = jest.spyOn(component, 'onCancel');
      const cancelBtn = fixture.debugElement.query(By.css('.cancel-btn'));
      cancelBtn.nativeElement.click();
      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should render dx-select-box', () => {
      const selectBox = fixture.debugElement.query(By.css('dx-select-box'));
      expect(selectBox).toBeTruthy();
    });
  });
});
