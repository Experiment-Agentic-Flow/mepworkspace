import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewIntegrationModal } from './new-integration.modal';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { Subject } from 'rxjs';
import { CompanySummary, IntegrationTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('NewIntegrationModal', () => {
  let component: NewIntegrationModal;
  let fixture: ComponentFixture<NewIntegrationModal>;

  let failureSubject: Subject<any>;
  let successSubject: Subject<any>;
  let openModalSubject: Subject<any>;

  let routerStub: Partial<Router>;
  let stateServiceStub: Partial<StateService>;

  const companyMock = {
    companyId: '123',
    companyName: 'Test Company',
    companyStatus: 'Active',
  } as CompanySummary;

  beforeEach(async () => {
    failureSubject = new Subject();
    successSubject = new Subject();
    openModalSubject = new Subject();

    routerStub = {
      navigate: jest.fn(),
    };

    stateServiceStub = {
      openCreateIntegrationModal$: openModalSubject.asObservable(),
      isCreateIntegrationSuccess$: successSubject.asObservable(),
      isCreateIntegrationFailure$: failureSubject.asObservable(),
      createIntegration: jest.fn(),
      showToastMessage: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [NewIntegrationModal],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: StateService, useValue: stateServiceStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(NewIntegrationModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('FormGroup', () => {
    it('should create the formGroup correctly', () => {
      expect(component.formGroup).toBeDefined();
      expect(component.typeControl).toBeDefined();
    });

    it('the typeControl should be undefined when formGroup is not initialized', () => {
      component.formGroup = undefined as any;

      expect(component.typeControl).toBeUndefined();
    });

    ['', null, undefined].forEach((value) => {
      it(`should mark typeControl as required if value is ${value}`, () => {
        const typeControl = component.formGroup.get('type');
        typeControl?.setValue(value);

        expect(typeControl?.valid).toBeFalsy();
        expect(typeControl?.hasError('required')).toBeTruthy();
      });
    });

    ['', null, undefined].forEach((value) => {
      it(`the formGroup should be invalid when typeControl is ${value}`, () => {
        const typeControl = component.formGroup.get('type');
        typeControl?.setValue(value);

        expect(typeControl?.valid).toBeFalsy();
        expect(component.formGroup.valid).toBeFalsy();
      });
    });

    it('the formGroup should be valid when type is selected', () => {
      const typeControl = component.formGroup.get('type');
      const validType = IntegrationTypeEnum.Manual;

      typeControl?.setValue(validType);

      expect(typeControl?.valid).toBeTruthy();
      expect(component.formGroup.valid).toBeTruthy();
    });
  });

  it('should call resetModal when openCreateIntegrationModal$ emits', () => {
    const resetModalSpy = jest.spyOn(component, 'resetModal');

    component.ngOnInit();
    openModalSubject.next({ company: companyMock });

    expect(resetModalSpy).toHaveBeenCalled();
  });

  it('should set the company object properly when openCreateIntegrationModal$ emits', () => {
    component.ngOnInit();
    openModalSubject.next({ company: companyMock });

    expect(component.company).toBe(companyMock);
  });

  it('should open modal when openCreateIntegrationModal$ emits', () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'newIntegrationModal';
    dialog.showModal = jest.fn();
    document.body.appendChild(dialog);

    component.ngOnInit();
    openModalSubject.next({ company: companyMock });

    expect(dialog.showModal).toHaveBeenCalled();
    dialog.remove();
  });

  [IntegrationTypeEnum.Manual, IntegrationTypeEnum.Pricing, IntegrationTypeEnum.Procurement].forEach((type) => {
    it(`should set typeControl and selectedType to the correct value: ${type} when radioBtnChanged is called`, () => {
      const event = { target: { innerText: type } };

      component.radioBtnChanged(event);

      expect(component.typeControl?.value).toBe(type);
      expect(component.selectedType).toBe(type);
    });
  });

  it('should close modal when cancelBtnClick was called', () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'newIntegrationModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    component.cancelBtnClick();

    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });

  it('should reset all modal properties to null when resetModal was called', () => {
    component.selectedType = IntegrationTypeEnum.Manual;
    component.company = companyMock;
    component.isFormSubmitted = true;
    component.formGroup.get('type')?.setValue(IntegrationTypeEnum.Manual);

    component.resetModal();

    expect(component.selectedType).toBe(null);
    expect(component.company).toBe(null);
    expect(component.isFormSubmitted).toBe(false);
    expect(component.formGroup.get('type')?.value).toBe(null);
  });

  it(`should set isFormSubmitted to true when startBtnClick is called`, () => {
    component.isFormSubmitted = false;

    component.startBtnClick();

    expect(component.isFormSubmitted).toBe(true);
  });

  it('should show an error toast message in case the integration was not created', () => {
    component.company = companyMock;
    component.selectedType = IntegrationTypeEnum.Manual;
    component.formGroup.get('type')?.setValue(IntegrationTypeEnum.Manual);

    component.startBtnClick();
    failureSubject.next(true);

    expect(stateServiceStub.showToastMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Error: Distributor Integration Start failed.',
        type: 'error',
      })
    );
  });

  it('should navigate to DistributorIntegrations page in case the integration was created successfully', () => {
    component.company = companyMock;
    component.selectedType = IntegrationTypeEnum.Manual;
    component.formGroup.get('type')?.setValue(IntegrationTypeEnum.Manual);

    component.startBtnClick();
    successSubject.next(true);

    expect(routerStub.navigate).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.DistributorIntegrations]);
  });
});
