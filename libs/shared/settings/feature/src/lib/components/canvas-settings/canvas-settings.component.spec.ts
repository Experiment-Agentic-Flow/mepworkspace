import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { DxTabPanelModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { CanvasSettingsComponent } from './canvas-settings.component';
import { SimpleChange } from '@angular/core';

describe('CanvasSettingsComponent', () => {
  let component: CanvasSettingsComponent;
  let fixture: ComponentFixture<CanvasSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const canvasData = {
    verticalLength: '',
    adderValue: 10,
    showOnCanvas: true
  }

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
        { provide: FormBuilder, useFactory: () => formBuilder }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasSettingsComponent);
    component = fixture.componentInstance;
    component. canvasSettingsViewModel = canvasData;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call createFormObject when form have data', () => {
      component. canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({  canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();
    });

    it('should call createFormObject when form have no data', () => {
      component. canvasSettingsViewModel = canvasData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({  canvasSettingsViewModel1: new SimpleChange(true, '', undefined) });
      expect(component.createFormObject).not.toHaveBeenCalled();
    });

    it('should call formValuesChanges when form is not valid', waitForAsync(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({  canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      fixture.detectChanges();
      component.canvasSettingsForm.controls['adderValue'].setValue(12);
      component.canvasSettingsForm.controls['showOnCanvas'].setValue(true);
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

    it('should call formValuesChanges when form is valid', waitForAsync(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({  canvasSettingsViewModel: new SimpleChange(true, canvasData, undefined) });
      fixture.detectChanges();
      component.canvasSettingsForm.controls['adderValue'].setValue(12);
      component.canvasSettingsForm.controls['showOnCanvas'].setValue(true);
      component.canvasSettingsForm.controls['verticalLength'].setValue('Adder');
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

  });

});
