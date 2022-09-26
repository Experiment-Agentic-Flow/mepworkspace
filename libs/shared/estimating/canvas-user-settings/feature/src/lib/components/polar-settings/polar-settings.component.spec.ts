import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { DxTabPanelModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PolarSettingsComponent } from './polar-settings.component';
import { SimpleChange } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';

describe('PolarSettingsComponent', () => {
  let component: PolarSettingsComponent;
  let fixture: ComponentFixture<PolarSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const polarSettings = {
    polarCountEnabled: true,
    angleInterval: 45,
  };
  const stateServiceStub = {
    get enablePolarModeSetrtingsfeature$() {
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
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule,
      ],
      declarations: [PolarSettingsComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PolarSettingsComponent);
    component = fixture.componentInstance;
    component.polarSettingsViewModel = polarSettings;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call createPolarSettingsForm when form have data', () => {
      const polarSettingsData = {
        polarCountEnabled: false,
        angleInterval: 45,
      };
      component.polarSettingsViewModel = polarSettingsData;
      spyOn(component, 'createPolarSettingsForm').and.callThrough();
      component.ngOnChanges({ polarSettingsViewModel: new SimpleChange(true, polarSettings, undefined) });
      expect(component.createPolarSettingsForm).toHaveBeenCalled();
    });

    it('should call createPolarSettingsForm when form have no data', () => {
      component.polarSettingsViewModel = null;
      spyOn(component, 'createPolarSettingsForm').and.callThrough();
      component.ngOnChanges({ polarSettingsViewModel1: new SimpleChange(true, '', undefined) });
      expect(component.createPolarSettingsForm).not.toHaveBeenCalled();
    });

    it(
      'should call polarFormValuesChanges when form is not valid',
      waitForAsync(() => {
        spyOn(component, 'polarFormValuesChanges').and.callThrough();
        component.ngOnChanges({ polarSettingsViewModel: new SimpleChange(true, polarSettings, undefined) });
        fixture.detectChanges();
        component.polarSettingsForm.controls['polarCountEnabled'].setValue(true);
        component.polarSettingsForm.controls['angleInterval'].setValue('');
        expect(component.polarFormValuesChanges).toHaveBeenCalled();
      })
    );

    it('should call formValuesChanges when form is valid', () => {
      spyOn(component, 'polarFormValuesChanges').and.callThrough();
      component.ngOnChanges({ polarSettingsViewModel: new SimpleChange(true, polarSettings, undefined) });
      fixture.detectChanges();
      component.polarSettingsForm.controls['polarCountEnabled'].setValue(true);
      component.polarSettingsForm.controls['angleInterval'].setValue('45');
      expect(component.polarFormValuesChanges).toHaveBeenCalled();
    });

    it('should call onCheckboxChange when checkbox checked', () => {
      const event = { target: { checked: true } };
      component.onCheckboxChange(event);
      expect(component.isPolarCountEnabled).toBe(false);
    });

    it('should call onCheckboxChange when checkbox unchecked', () => {
      const event = { target: { checked: false } };
      component.onCheckboxChange(event);
      expect(component.isPolarCountEnabled).toBe(true);
    });
  });
});
