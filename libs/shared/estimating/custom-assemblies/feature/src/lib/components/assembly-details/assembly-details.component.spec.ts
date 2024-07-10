/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';

import { AssemblyDetailsComponent } from './assembly-details.component';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks'
import { StateService } from '../../application-services/state.service';


describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;
  let stateService: StateService;

  beforeEach(waitForAsync(() => {
    const formBuilder: FormBuilder = new FormBuilder();

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return 'en' + key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    stateService = MockService(StateService, {
      assemblyItemsEnhancements$: of(false),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateService },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
      ],
      imports: [AssemblyDetailsComponent, ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsComponent, {
      set: {
        imports: [
          TranslocoTestingModule
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onValidateAssembly', () => {
    it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
      const spy = jest.spyOn(component.validateAssembly, 'emit');

      component.onValidateAssembly(true);

      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('onChangeAssemblyName', () => {
    it('should emit changeAssemblyName', () => {
      const spy = jest.spyOn(component.changeAssemblyName, 'emit');

      component.onChangeAssemblyName('test');

      expect(spy).toHaveBeenCalledWith('test');
    });
  });

  it('should emit changeAssemblyName when the assembly name is changed', () => {
    const spy = jest.spyOn(component.changeAssemblyName, 'emit');
    component.assemblyNameForm.controls['assemblyName'].setValue('test value');

    expect(spy).toHaveBeenCalledWith('test value');
  });
});
