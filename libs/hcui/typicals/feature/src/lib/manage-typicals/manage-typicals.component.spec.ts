import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageTypicalsComponent } from './manage-typicals.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('ManageTypicalsComponent', () => {
  let component: ManageTypicalsComponent;
  let fixture: ComponentFixture<ManageTypicalsComponent>;

  beforeEach(async () => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const typicalsFacadeStub = {
      isTypicalSuccessfullyCreated$: of(false),
      isExistingTypical$: of(false),
      createTypical() {},
      resetTypicalCreated() {},
      isExistingTypical() {}
    };

    const estimatesApiStub = {
      selectedEstimateId$: of('id91292'),
    };

    await TestBed.configureTestingModule({
      imports: [
        ManageTypicalsComponent,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: Router, useFactory: () => router },
        {
          provide: TypicalsFacade,
          useFactory: () => typicalsFacadeStub,
        },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('on closePopUp', () => {
    it('should remove outlet route', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.closePopUp();

      expect(routerSpy).toHaveBeenCalledTimes(1);
      expect(routerSpy).toHaveBeenCalledWith([{ outlets: { aux: null } }]);
    });

    it('should reset the values in the form and call resetTypicalCreated from facade', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const resetTypicalCreatedSpy = jest.spyOn(typicalsFacade, 'resetTypicalCreated');

      component.closePopUp();

      expect(component.manageTypicalsForm.get('typicalsName').value).toBeNull();
      expect(resetTypicalCreatedSpy).toHaveBeenCalled();
    });
  });

  it('onPopupHiding should reset error and close popup', () => {
    jest.spyOn(component.closeManageTypicalsPopUp, 'emit');

    component.onPopupHiding();

    expect(component.errorKey).toBeNull();
    expect(component.closeManageTypicalsPopUp.emit).toHaveBeenCalledWith(false);
  });

  describe('ngOnChanges', () => {
    it('should set isDisabledSavebutton to false if isEditTypicals not true', () => {
      component.isEditTypicals = false;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeFalsy();
    });

    it('should set isDisabledSavebutton to true if isEditTypicals  true', () => {
      component.isEditTypicals = true;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeTruthy();
    });
  });

  describe('manageTypicalsForm', () => {
    it('should return null if cannot find typicals name', () => {
      component.manageTypicalsForm = new FormBuilder().group({});
      expect(component.typicalName).toBeNull();
    });

    test.each([[''], [' '], [null], [undefined]])
      (
        'typicalName should show error when typical name is empty, empty with space, null or undefined and create button/enter is pressed',
        (typicalName) => {
          component.manageTypicalsForm.controls.typicalsName.setValue(typicalName);
          component.isOnSubmit = true;

          expect(component.manageTypicalsForm.controls.typicalsName.errors).toBeDefined();
          expect(component.manageTypicalsForm.controls.typicalsName.errors.required).toBeDefined();
          expect(component.showErrorForWhitespaceInvalidTypicalsName).toBe(true);
        }
      );
  });

  describe('onSubmit', () => {
    it('should call createTypical from typicals facade', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const createTypicalSpy = jest.spyOn(typicalsFacade, 'createTypical');

      component.onSubmit();

      expect(createTypicalSpy).toHaveBeenCalledTimes(1);
      expect(createTypicalSpy).toHaveBeenCalledWith({
        estimateId: component.estimateId,
        name: component.manageTypicalsForm.get('typicalsName').value,
      });
    });

    it('should show spinner', () => {
      component.onSubmit();

      const result = [];
      component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
        result.push(isSpinnerVisible);
      });
      expect(result[0]).toEqual(true);
    });
  });

  it('should close PopUp when typical is created successfully', () => {
    const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
    typicalsFacade.isTypicalSuccessfullyCreated$ = of(true);
    const spy = jest.spyOn(component, 'closePopUp');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });
});
