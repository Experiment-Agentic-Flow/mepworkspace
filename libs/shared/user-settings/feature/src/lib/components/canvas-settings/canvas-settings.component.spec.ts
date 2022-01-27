import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { DxTabPanelModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { CanvasSettingsComponent } from './canvas-settings.component';
import { SimpleChange } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { SegmentLengths, VerticalLengths, PointTexts, verticalLength } from '@hcworkspace/shared/user-settings/model';

describe('CanvasSettingsComponent', () => {
  let component: CanvasSettingsComponent;
  let fixture: ComponentFixture<CanvasSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const canvasData = {
    verticalLength: verticalLength.adder,
    adderValue: 10,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    showPointText: PointTexts.showAlways
  }

  const stateServiceStub = {
    get enableAddersElevationFeature$() {
      return of(true);
    },
    get enableShowOnDrawingFeature$() {
      return of(true);
    }
  };
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        StoreModule.forRoot({}),
        DxTabPanelModule,
        FormsModule, ReactiveFormsModule
      ],
      declarations: [CanvasSettingsComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    })
      .compileComponents();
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
    it('should call createFormObject when form have data', () => {
      component.canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();
    });

    it('should call createFormObject when form have no data', () => {
      component.canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ canvasSettingsViewModel1: new SimpleChange(true, '', undefined) });
      expect(component.createFormObject).not.toHaveBeenCalled();
    });

    it('should call formValuesChanges when form is not valid', waitForAsync(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      fixture.detectChanges();
      component.canvasSettingsForm.controls['adderValue'].setValue(12);
      component.canvasSettingsForm.controls['showOnCanvas'].setValue(true);
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

    it('should call formValuesChanges when form is valid', waitForAsync(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      fixture.detectChanges();
      component.canvasSettingsForm.controls['adderValue'].setValue(12);
      component.canvasSettingsForm.controls['showOnCanvas'].setValue(true);
      component.canvasSettingsForm.controls['verticalLength'].setValue('Adder');
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

  });

  describe('onVerticalLengthChange()', () => {
    const canvasData = {
      verticalLength: verticalLength.elevation,
      adderValue: 0,
      showOnCanvas: true,
      showSegmentLength: SegmentLengths.showWhenSelected,
      showVerticalLength: VerticalLengths.showAlways,
      showPointText: PointTexts.showAlways
    }

    it('should call onVerticalLengthChange when Elevation is selected', () => {
      component.canvasSettingsViewModel = canvasData;
      component.ngOnChanges({ canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      component.canvasSettingsForm.controls['verticalLength'].setValue('Elevation');

      component.onVerticalLengthChange({ target: { value: 'Elevation' } });
      expect(component.canvasSettingsForm.get('verticalLength').value).toEqual('Elevation');
    });

    it('should call onVerticalLengthChange when Adder is selected', () => {
      const canvasSettings = {
        verticalLength: verticalLength.adder,
        adderValue: 0,
        showOnCanvas: true,
        showSegmentLength: SegmentLengths.showWhenSelected,
        showVerticalLength: VerticalLengths.showAlways,
        showPointText: PointTexts.showNever
      }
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

});
