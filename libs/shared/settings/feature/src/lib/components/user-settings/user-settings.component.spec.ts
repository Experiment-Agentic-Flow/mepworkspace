import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { DxTabPanelModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { UserSettingsComponent } from './user-settings.component';
import { SimpleChange } from '@angular/core';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const userData = {
    id: 'test', value: {
      canvasSettings: {
        verticalLength: '',
        adderValue: 10,
        showOnDrawing: true
      }
    }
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
      declarations: [UserSettingsComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserSettingsComponent);
    component = fixture.componentInstance;
    component.userSettingsViewModel = userData;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call createFormObject', () => {
      component.userSettingsViewModel = userData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ userSettingsViewModel: new SimpleChange({ currentValue: userData }, true, undefined) });
      expect(component.createFormObject).toHaveBeenCalled();
    });

    it('should call createFormObject', () => {
      component.userSettingsViewModel = userData;
      spyOn(component, 'createFormObject').and.callThrough();
      component.ngOnChanges({ userSettingsViewModel1: new SimpleChange({ currentValue: '' }, true, undefined) });
      expect(component.createFormObject).not.toHaveBeenCalled();
    });

    it('should call formValuesChanges when form is not valied', async(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({ userSettingsViewModel: new SimpleChange({ currentValue: userData }, true, undefined) });
      fixture.detectChanges();
      component.userSettingsForm.controls['adderValue'].setValue(12);
      component.userSettingsForm.controls['showOnDrawing'].setValue(true);
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));

    it('should call formValuesChanges when form is valid', async(() => {
      spyOn(component, 'formValuesChanges').and.callThrough();
      component.ngOnChanges({ userSettingsViewModel: new SimpleChange({ currentValue: userData }, true, undefined) });
      fixture.detectChanges();
      component.userSettingsForm.controls['adderValue'].setValue(12);
      component.userSettingsForm.controls['showOnDrawing'].setValue(true);
      component.userSettingsForm.controls['verticalLength'].setValue('Adder');
      expect(component.formValuesChanges).toHaveBeenCalled();
    }));
    
  });

});
