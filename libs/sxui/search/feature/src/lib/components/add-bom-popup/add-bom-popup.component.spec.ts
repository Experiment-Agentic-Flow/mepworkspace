import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AddBomPopupComponent } from './add-bom-popup.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BomsService } from '@hcworkspace/sxui/procurement-projects/feature';

describe('AddBomPopupComponent', () => {
  let component: AddBomPopupComponent;
  let fixture: ComponentFixture<AddBomPopupComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  let toastService: MepToastService;

  const mockedBom = {
    id: 'abc123',
    projectId: 'project123',
    name: 'Dummy Name',
    description: 'Dummy Description',
    applicationName: 'Dummy App',
    createDate: new Date(),
    createdBy: 'Dummy User',
    lastUpdatedDate: new Date(),
  };

  const mockedAddNewBom = {
    projectId: 'project123',
    name: 'Dummy Name',
    description: 'Dummy Description',
    applicationName: 'Dummy App',
    createdBy: 'Dummy User',
    lastUpdatedDate: new Date(),
  };

  const facadeStub = {
    get isAddNewBomSuccess$() {
      return of({ bomId: mockedBom.id });
    },
    get isAddNewBomFailure$() {
      return of({ errorMessage: 'error' });
    },

    get boms$() {
      return of([mockedBom]);
    },

    loadBoms() {
      return of([mockedBom]);
    },

    addNewBom() {
      return of({ ...mockedAddNewBom });
    },

    bomSelected(bom: BomModel) {
      return of(bom);
    },
  };

  const bomsServiceStub = {
    loadAllBoms: (projectId, pageNumber = 1, pageSize = 100) => {
      return of(projectId, pageNumber, pageSize);
    }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AddBomPopupComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },
        { provide: BomsService, useFactory: () => bomsServiceStub }
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddBomPopupComponent);
    component = fixture.componentInstance;
    toastService = TestBed.inject(MepToastService);

    spyOn(toastService, 'error');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call setAddBomItemsForm during ngOnInit', () => {
      const spy = spyOn(component, 'setAddBomItemsForm');

      component.ngOnInit();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('submitDisabled', () => {
    it('should return true when the form is invalid', () => {
      component.addNewBomForm.setErrors({});
      expect(component.submitDisabled).toBe(true);
    });

    it('should return false when the form is valid', () => {
      component.bomNameControl.setValue('value');

      expect(component.submitDisabled).toBe(false);
    });
  });

  describe('Get', () => {
    it('bomNameControl should return FormControl', () => {
      const control = component.bomNameControl;
      expect(control).toBeTruthy();
      expect(control?.setValue).toBeTruthy();
    });

    it('bomDescriptionControl should return FormControl', () => {
      const control = component.bomDescriptionControl;
      expect(control).toBeTruthy();
      expect(control?.setValue).toBeTruthy();
    });
  });

  describe('submitForm', () => {
    it('should addNewBom action with newBom obj', () => {
      const addNewBomSpy = spyOn(facadeStub, 'addNewBom');
      expect(component.showSpinner).toBeFalsy();

      component.submitForm();

      expect(component.showSpinner).toBeTruthy();
      expect(addNewBomSpy).toHaveBeenCalled();
    });
  });

  describe('closePopup', () => {
    it('should emit closeAddBomPopup output emitter ', () => {
      const spy = spyOn(component.closeAddBomPopup, 'emit');

      component.closePopup();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('boms$ subscrilption', () => {
    it('should call bomSelected and emit addNewBomWithItems when a matching bom is found', fakeAsync(() => {
      const bomSelectedSpy = spyOn(facadeStub, 'bomSelected');
      const addNewBomWithItemsSpy = spyOn(component.addNewBomWithItems, 'emit');
      component.boms$ = of([mockedBom]);
      component.bomId = mockedBom.id;
      component.ngOnInit();

      component.submitForm();
      tick();

      expect(bomSelectedSpy).toHaveBeenCalled();
      expect(addNewBomWithItemsSpy).toHaveBeenCalledWith(mockedBom.id);
    }));

    it('should not emit addNewBomWithItems event when no matching bom is found', fakeAsync(() => {
      const addNewBomWithItemsSpy = spyOn(component.addNewBomWithItems, 'emit');
      component.boms$ = of([]);
      component.bomId = 'nonexistentId';

      component.ngOnInit();

      tick();

      expect(addNewBomWithItemsSpy).not.toHaveBeenCalled();
    }));
  });

  describe('setAddBomItemsForm', () => {
    it('should create the form with bomName and bomDescription controls', () => {
      component.setAddBomItemsForm();

      expect(component.bomNameControl).toBeTruthy();
      expect(component.bomDescriptionControl).toBeTruthy();
    });

    it('should make bomName control required', () => {
      component.setAddBomItemsForm();

      expect(component.bomNameControl.hasError('required')).toBeTruthy();
    });

    it('should not make bomDescription control required', () => {
      component.setAddBomItemsForm();

      expect(component.bomDescriptionControl.hasError('required')).toBeFalsy();
    });
  });
});
