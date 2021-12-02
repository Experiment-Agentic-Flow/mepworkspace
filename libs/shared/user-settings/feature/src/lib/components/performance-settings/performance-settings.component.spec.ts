import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PerformanceSettings } from '@hcworkspace/data-models/estimate-models';
import { DxTabPanelModule } from 'devextreme-angular';

import { PerformanceSettingsComponent } from './performance-settings.component';

describe('PerformanceSettingsComponent', () => {
  let component: PerformanceSettingsComponent;
  let fixture: ComponentFixture<PerformanceSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  let perfData: PerformanceSettings;

  beforeEach(async () => {
    perfData = {
      performanceLevel: 'Default',
      useCaching: false,
      isSkip: false,
      isKeepCaching: false,
      cacheDuration: 500,
    };

    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule, DxTabPanelModule],
      declarations: [PerformanceSettingsComponent],
      providers: [{ provide: FormBuilder, useFactory: () => formBuilder }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PerformanceSettingsComponent);
    component = fixture.componentInstance;
    component.performanceSettingsViewModel = perfData;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call createFormObject when form have data', () => {
      component.performanceSettingsViewModel = perfData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();
    });

    it('should call createFormObject when form have no data', () => {
      component.performanceSettingsViewModel = perfData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ performanceSettingsViewModel1: new SimpleChange(true, '', undefined) });
      expect(component.createFormObject).not.toHaveBeenCalled();
    });

    it(
      'should call formValuesChanges when form is not valid',
      waitForAsync(() => {
        spyOn(component, 'formValuesChanges').and.callThrough();
        component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
        fixture.detectChanges();
        component.performanceSettingsForm.controls['performanceLevel'].setValue('Custom');
        component.performanceSettingsForm.controls['cacheDuration'].setValue(10);
        expect(component.formValuesChanges).toHaveBeenCalled();
      })
    );

    it(
      'should call formValuesChanges when form is valid',
      waitForAsync(() => {
        spyOn(component, 'formValuesChanges').and.callThrough();
        component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
        fixture.detectChanges();
        component.performanceSettingsForm.controls['performanceLevel'].setValue('Custom');
        component.performanceSettingsForm.controls['isSkip'].setValue(true);
        component.performanceSettingsForm.controls['cacheDuration'].setValue(600);
        expect(component.formValuesChanges).toHaveBeenCalled();
      })
    );
  });

  describe('onPerformanceLevelChange()', () => {
    it('should call onPerformanceLevelChange when Faster is selected', () => { // TODO: this isn't what needs to be tested about onPerformanceLevelChange, nor is it what is being currently tested
      component.performanceSettingsViewModel = perfData;
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
      component.performanceSettingsForm.controls['performanceLevel'].setValue('Faster');

      component.onPerformanceLevelChange({ target: { value: 'Faster' } });
      expect(component.performanceSettingsForm.get('performanceLevel').value).toEqual('Faster'); // TODO: this has nothing to do with onPerformanceLevelChange; it's this unit test that set this value
    });

    it('should call onPerformanceLevelChange when Fastest is selected', () => { // TODO: this isn't what needs to be tested about onPerformanceLevelChange, nor is it what is being currently tested
      const updatedPerfData = <any>{
        performanceLevel: 'Fastest',
        useCaching: false,
        isSkip: false,
        isKeepCaching: false,
        cacheDuration: 500,
      };
      component.performanceSettingsViewModel = updatedPerfData;
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, updatedPerfData, undefined) });

      component.onPerformanceLevelChange({ target: { value: 'Fastest' } });
      expect(component.performanceSettingsForm.value.performanceLevel).toEqual('Fastest'); // TODO: this has nothing to do with onPerformanceLevelChange; it's this unit test that set this value
    });

    it('should call onPerformanceLevelChange, When the performance level Value is empty and the user changes to Custom then assign Custom to performance level', () => { // TODO: this isn't what needs to be tested about onPerformanceLevelChange, nor is it what is being currently tested
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, null) });
      component.performanceSettingsForm.value.adderValue = null;
      component.performanceSettingsForm.controls['performanceLevel'].setValue('Custom');

      component.onPerformanceLevelChange({ target: { value: 'Custom' } });
      expect(component.performanceSettingsForm.value.performanceLevel).toEqual('Custom'); // TODO: this has nothing to do with onPerformanceLevelChange; it's this unit test that set// TODO: this isn't what needs to be tested about onPerformanceLevelChange, nor is it what is being currently tested this value
    });
  });
});
