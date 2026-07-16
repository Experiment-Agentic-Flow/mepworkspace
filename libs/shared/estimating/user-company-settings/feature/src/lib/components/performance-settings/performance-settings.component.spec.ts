import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PerformanceSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTabPanelModule } from 'devextreme-angular';
import { of } from 'rxjs';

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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
        DxTabPanelModule,
      ],
      declarations: [PerformanceSettingsComponent],
      providers: [{ provide: FormBuilder, useFactory: () => formBuilder },
        provideZoneChangeDetection()
      ],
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
      jest.spyOn(component, 'createFormObject');
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();
    });

    it('should call createFormObject when form have no data', () => {
      component.performanceSettingsViewModel = perfData;
      jest.spyOn(component, 'createFormObject');
      component.ngOnChanges({ performanceSettingsViewModel1: new SimpleChange(true, '', undefined) });
      expect(component.createFormObject).not.toHaveBeenCalled();
    });

    it('should call formValuesChanges when form is not valid', waitForAsync(() => {
      jest.spyOn(component, 'formValuesChanges');
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
      fixture.detectChanges();
      component.performanceSettingsForm.controls['performanceLevel'].setValue('Custom');
      component.performanceSettingsForm.controls['cacheDuration'].setValue(10);
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

    it('should call formValuesChanges when form is valid', waitForAsync(() => {
      jest.spyOn(component, 'formValuesChanges');
      component.ngOnChanges({ performanceSettingsViewModel: new SimpleChange(true, perfData, undefined) });
      fixture.detectChanges();
      component.performanceSettingsForm.controls['performanceLevel'].setValue('Custom');
      component.performanceSettingsForm.controls['isSkip'].setValue(true);
      component.performanceSettingsForm.controls['cacheDuration'].setValue(600);
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));
  });

  describe('formValuesChanges()', () => {
    it('should not save form value including disabled fields if performanceSettingsForm is invalid', fakeAsync(() => {
      jest.spyOn(component.performanceSettingsChanged, 'emit');
      component.performanceSettingsForm = <any>{
        valueChanges: of({}),
        invalid: true,
      };

      component.formValuesChanges();

      expect(component.performanceSettingsChanged.emit).not.toHaveBeenCalled();
    }));
    it('should save form value including disabled fields', fakeAsync(() => {
      jest.spyOn(component.performanceSettingsChanged, 'emit');
      component.performanceSettingsForm = component.formBuilder.group({
        performanceLevel: ['Faster'],
        isSkip: [true],
        isKeepCaching: [true],
        cacheDuration: [750],
      });

      component.formValuesChanges();
      component.performanceSettingsForm.get('performanceLevel').setValue('Fastest');
      component.performanceSettingsForm.get('isSkip').disable();
      component.performanceSettingsForm.get('isKeepCaching').disable();
      component.performanceSettingsForm.get('cacheDuration').disable();
      tick(1001);

      expect(component.performanceSettingsChanged.emit).toHaveBeenCalledWith({
        value: {
          performanceSettings: {
            performanceLevel: 'Fastest',
            useCaching: true,
            isSkip: true,
            isKeepCaching: true,
            cacheDuration: 750,
          },
        },
      });
    }));
  });

  describe('onPerformanceLevelChange()', () => {
    describe('if performance level is Custom', () => {
      it('should enable custom controls', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').disable();
        component.performanceSettingsForm.get('isKeepCaching').disable();
        component.performanceSettingsForm.get('cacheDuration').disable();

        component.onPerformanceLevelChange({
          target: { value: 'Custom' },
        });

        expect(component.performanceSettingsForm.get('isSkip').enabled).toBe(true);
        expect(component.performanceSettingsForm.get('isKeepCaching').enabled).toBe(true);
        expect(component.performanceSettingsForm.get('cacheDuration').enabled).toBe(true);
      });
    });

    describe('if performance level is Faster', () => {
      it('should disable custom controls', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').enable();
        component.performanceSettingsForm.get('isKeepCaching').enable();
        component.performanceSettingsForm.get('cacheDuration').enable();

        component.onPerformanceLevelChange({
          target: { value: 'Faster' },
        });

        expect(component.performanceSettingsForm.get('isSkip').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('isKeepCaching').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('cacheDuration').enabled).toBe(false);
      });

      it('should set the appropriate control values', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').setValue(null);
        component.performanceSettingsForm.get('isKeepCaching').setValue(null);
        component.performanceSettingsForm.get('cacheDuration').setValue(null);

        component.onPerformanceLevelChange({
          target: { value: 'Faster' },
        });

        expect(component.performanceSettingsForm.get('isSkip').value).toBe(false);
        expect(component.performanceSettingsForm.get('isKeepCaching').value).toBe(false);
        expect(component.performanceSettingsForm.get('cacheDuration').value).toBe(750);
      });
    });

    describe('if performance level is Fastest', () => {
      it('should disable custom controls', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').enable();
        component.performanceSettingsForm.get('isKeepCaching').enable();
        component.performanceSettingsForm.get('cacheDuration').enable();

        component.onPerformanceLevelChange({
          target: { value: 'Fastest' },
        });

        expect(component.performanceSettingsForm.get('isSkip').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('isKeepCaching').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('cacheDuration').enabled).toBe(false);
      });

      it('should set the appropriate control values', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').setValue(null);
        component.performanceSettingsForm.get('isKeepCaching').setValue(null);
        component.performanceSettingsForm.get('cacheDuration').setValue(null);

        component.onPerformanceLevelChange({
          target: { value: 'Fastest' },
        });

        expect(component.performanceSettingsForm.get('isSkip').value).toBe(true);
        expect(component.performanceSettingsForm.get('isKeepCaching').value).toBe(true);
        expect(component.performanceSettingsForm.get('cacheDuration').value).toBe(750);
      });
    });

    describe('if performance level is Default', () => {
      it('should disable custom controls', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').enable();
        component.performanceSettingsForm.get('isKeepCaching').enable();
        component.performanceSettingsForm.get('cacheDuration').enable();

        component.onPerformanceLevelChange({
          target: { value: 'Default' },
        });

        expect(component.performanceSettingsForm.get('isSkip').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('isKeepCaching').enabled).toBe(false);
        expect(component.performanceSettingsForm.get('cacheDuration').enabled).toBe(false);
      });

      it('should set the appropriate control values', () => {
        component.createFormObject();
        component.performanceSettingsForm.get('isSkip').setValue(null);
        component.performanceSettingsForm.get('isKeepCaching').setValue(null);
        component.performanceSettingsForm.get('cacheDuration').setValue(null);

        component.onPerformanceLevelChange({
          target: { value: 'Default' },
        });

        expect(component.performanceSettingsForm.get('isSkip').value).toBe(false);
        expect(component.performanceSettingsForm.get('isKeepCaching').value).toBe(false);
        expect(component.performanceSettingsForm.get('cacheDuration').value).toBe(500);
      });
    });
  });

  describe('createFormObject()', () => {
    it('should create cacheDuration as enabled when performanceLevel is Custom', () => {
      component.performanceSettingsViewModel = {
        ...perfData,
        performanceLevel: 'Custom',
      };
      component.createFormObject();

      expect(component.performanceSettingsForm.get('cacheDuration').enabled).toBe(true);
    });
  });
});
