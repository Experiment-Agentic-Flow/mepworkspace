import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddBomPopupComponent } from './add-bom-popup.component';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { featureScopeLoader, featureScopeName } from '../../transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

describe('AddBomPopupComponent', () => {
  let component: AddBomPopupComponent;
  let fixture: ComponentFixture<AddBomPopupComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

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
      return of(true);
    },

    get boms$() {
      return of([mockedBom]);
    },

    loadBoms() {
      return of([]);
    },

    addNewBom() {
      return of({ ...mockedAddNewBom });
    },

    bomSelected(bom: BomModel) {
      return of(bom);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AddBomPopupComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
            loader: featureScopeLoader,
          },
          multi: true,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddBomPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setAddBomItemsFormForm during ngOnInit', () => {
    const spy = spyOn(component, 'setAddBomItemsFormForm');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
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
      expect(component.showSpinner).toBeFalsy();

      component.submitForm();

      expect(component.showSpinner).toBeTruthy();
      expect(facadeStub.addNewBom).toHaveBeenCalled();
    });
  });

  describe('closePopup', () => {
    it('should emit closeAddBomPopup output emitter ', () => {
      const spy = spyOn(component.closeAddBomPopup, 'emit');

      component.closePopup();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('', () => {
    beforeEach(() => {
      component.boms$ = of([mockedBom]);
    });
    it('should emit addNewBomWithItems event when a matching bom is found', () => {
      spyOn(component.addNewBomWithItems, 'emit');

      component.bomId = mockedBom.id;
      component.ngOnInit();

      fixture.whenStable().then(() => {
        expect(component.addNewBomWithItems.emit).toHaveBeenCalledWith(mockedBom.id);
      });
    });

    it('should call bomSelected and emit addNewBomWithItems when a matching bom is found', () => {
      spyOn(facadeStub, 'bomSelected');
      spyOn(component.addNewBomWithItems, 'emit');

      component.bomId = mockedBom.id;
      component.ngOnInit();

      fixture.whenStable().then(() => {
        expect(facadeStub.bomSelected).toHaveBeenCalledWith(mockedBom);
        expect(component.addNewBomWithItems.emit).toHaveBeenCalledWith(mockedBom.id);
      });
    });

    it('should not emit addNewBomWithItems event when no matching bom is found', () => {
      spyOn(component.addNewBomWithItems, 'emit');

      component.bomId = 'nonexistentId';
      component.ngOnInit();

      fixture.whenStable().then(() => {
        expect(component.addNewBomWithItems.emit).not.toHaveBeenCalled();
      });
    });
  });

  describe('setAddBomItemsFormForm', () => {
    it('should create the form with bomName and bomDescription controls', () => {
      component.setAddBomItemsFormForm();

      expect(component.bomNameControl).toBeTruthy();
      expect(component.bomDescriptionControl).toBeTruthy();
    });

    it('should make bomName control required', () => {
      component.setAddBomItemsFormForm();

      expect(component.bomNameControl.hasError('required')).toBeTruthy();
    });

    it('should not make bomDescription control required', () => {
      component.setAddBomItemsFormForm();

      expect(component.bomDescriptionControl.hasError('required')).toBeFalsy();
    });
  });
});
