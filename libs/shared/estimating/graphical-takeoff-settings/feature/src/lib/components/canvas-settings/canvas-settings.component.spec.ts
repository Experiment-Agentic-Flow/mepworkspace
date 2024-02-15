import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CanvasSettingsComponent } from './canvas-settings.component';
import { ColorPickerModule } from 'ngx-color-picker';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import {
  CanvasSettings,
  PointTexts,
  SegmentLengths,
  verticalLength,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { DxTabPanelModule } from 'devextreme-angular';
import { MockModule, MockComponent } from 'ng-mocks';

describe('CanvasSettingsComponent', () => {
  let component: CanvasSettingsComponent;
  let fixture: ComponentFixture<CanvasSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const canvasData: CanvasSettings = {
    verticalLength: verticalLength.adder,
    adderValue: 10,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    showPointText: PointTexts.showAlways,
    showOutline: true,
    outlineColor: '#fbad26',
    strokeWidth: 3,
    maxZoomLevel: 5,
  };

  const stateServiceStub = {
    get enableAddersElevationFeature$() {
      return of(true);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        StoreModule.forRoot({}),
        DxTabPanelModule,
        MockModule(ColorPickerModule),
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [CanvasSettingsComponent, MockComponent(ToggleButtonComponent)],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasSettingsComponent);
    component = fixture.componentInstance;
    component.canvasSettingsViewModel = canvasData;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should create form if data changed', fakeAsync(() => {
      component.canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();
      spyOn(component.canvasSettingsChanged, 'emit');

      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();

      component.canvasSettingsForm.get('showPointText').setValue(PointTexts.showNever);
      tick(1001);
      expect(component.canvasSettingsChanged.emit).toHaveBeenCalledWith({
        value: { canvasSettings: { ...canvasData, showPointText: PointTexts.showNever } },
      });
    }));

    it('should not create form if data did not change', () => {
      component.canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();

      component.ngOnChanges({ canvasSettingsViewModel1: new SimpleChange(true, '', undefined) });

      expect(component.createFormObject).not.toHaveBeenCalled();
    });
  });

  describe('onVerticalLengthChange()', () => {
    const canvasData: CanvasSettings = {
      verticalLength: verticalLength.elevation,
      adderValue: 0,
      showOnCanvas: true,
      showSegmentLength: SegmentLengths.showWhenSelected,
      showVerticalLength: VerticalLengths.showAlways,
      showPointText: PointTexts.showAlways,
      showOutline: true,
      outlineColor: '#fbad26',
      strokeWidth: 3,
      maxZoomLevel: 5,
    };

    it('should call onVerticalLengthChange when Elevation is selected', () => {
      component.canvasSettingsViewModel = canvasData;
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      component.canvasSettingsForm.controls['verticalLength'].setValue('Elevation');

      component.onVerticalLengthChange({ target: { value: 'Elevation' } });
      expect(component.canvasSettingsForm.get('verticalLength').value).toEqual('Elevation');
    });

    it('should call onVerticalLengthChange when Adder is selected', () => {
      const canvasSettings: CanvasSettings = {
        verticalLength: verticalLength.adder,
        adderValue: 0,
        showOnCanvas: true,
        showSegmentLength: SegmentLengths.showWhenSelected,
        showVerticalLength: VerticalLengths.showAlways,
        showPointText: PointTexts.showNever,
        showOutline: true,
        outlineColor: '#fbad26',
        strokeWidth: 3,
        maxZoomLevel: 5,
      };
      component.canvasSettingsViewModel = canvasSettings;
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasSettings, undefined) });

      component.onVerticalLengthChange({ target: { value: 'Adder' } });
      expect(component.canvasSettingsForm.value.verticalLength).toEqual('Adder');
    });

    it('should call onVerticalLengthChange, When the Adder Value is empty and the user changes to Elevation then assign default the Adder Value to 0', () => {
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, null) });
      component.canvasSettingsForm.value.adderValue = null;
      component.canvasSettingsForm.controls['verticalLength'].setValue('Elevation');

      component.onVerticalLengthChange({ target: { value: 'Elevation' } });
      expect(component.canvasSettingsForm.value.verticalLength).toEqual('Elevation');
    });
  });

  it('should set stroke width value as viewmodel data if strokeWidth control has error', () => {
    spyOn(component, 'canvasSettingsChangedEmitter').and.callThrough();
    component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, null) });
    component.canvasSettingsForm.controls['strokeWidth'].setValue(0);

    component.setIsShowOutlineToggled(true);
    expect(component.canvasSettingsForm.value.strokeWidth).toBe(3);
    expect(component.canvasSettingsChangedEmitter).toHaveBeenCalled();
  });

  it('should set stroke width value based on form if strokeWidth control has no error', () => {
    component.isShowOutline = false;
    spyOn(component, 'canvasSettingsChangedEmitter').and.callThrough();
    component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, null) });
    component.canvasSettingsForm.controls['strokeWidth'].setValue(5);

    component.setIsShowOutlineToggled({ value: true });
    expect(component.isShowOutline).toEqual(true);
    expect(component.canvasSettingsForm.value.strokeWidth).toBe(5);
    expect(component.canvasSettingsChangedEmitter).toHaveBeenCalled();
  });

  it('should return if form is invalid on valueChanges', () => {
    const canvasSettings: CanvasSettings = {
      verticalLength: verticalLength.adder,
      adderValue: 0,
      showOnCanvas: true,
      showSegmentLength: SegmentLengths.showWhenSelected,
      showVerticalLength: VerticalLengths.showAlways,
      showPointText: PointTexts.showNever,
      showOutline: true,
      outlineColor: '#fbad26',
      strokeWidth: 0,
      maxZoomLevel: 5,
    };

    spyOn(component, 'canvasSettingsChangedEmitter').and.callThrough();
    component.canvasSettingsViewModel = canvasSettings;
    component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasSettings, undefined) });

    spyOn(component.canvasSettingsForm.valueChanges, 'subscribe').and.returnValue(null);
    component.canvasSettingsForm.patchValue(canvasSettings);

    expect(component.canvasSettingsForm.invalid).toEqual(true);
    expect(component.canvasSettingsChangedEmitter).not.toHaveBeenCalled();
  });
});
