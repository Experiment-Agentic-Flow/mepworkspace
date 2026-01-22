import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AddItemToBomPopupComponent } from './add-item-to-bom-popup.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { BomModel } from '@hcworkspace/sxui/search/model';
import { take } from 'rxjs/operators';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { StateService } from '../../application-services/state.service';

describe('AddItemToBomDialogComponent', () => {
  let component: AddItemToBomPopupComponent;
  let fixture: ComponentFixture<AddItemToBomPopupComponent>;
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

  const mockBoms = {
    itemCount: 1,
    items: [
      mockedBom
    ] as BomModel[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1
  } as Paginated<BomModel>;

  const mockProject = { id: 1, name: 'test' };

  const stateServiceStub = {
    get selectedBom$() {
      return of({
        id: '123',
      });
    },
    get boms$() {
      return of(mockBoms);
    },
    get allUserProjects$() {
      return of([mockProject]);
    },
    get isAddNewBomLinesFailure$() {
      return of(false);
    },
    get isLoadBomsFailure$() {
      return of(false);
    },
    selectProject: (projectId) => {
      return of(projectId);
    },
    bomSelected: (bom: BomModel) => {
      return of(bom);
    },
    loadAllBoms: (projectId, pageNumber = 1, pageSize = 100) => {
      return of(projectId, pageNumber, pageSize);
    }
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [AddItemToBomPopupComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(AddItemToBomPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setAddBomItemsForm during ngOnInit', () => {
    const spy = spyOn(component, 'setAddBomItemsForm');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });

  describe('spinner visibility stuff', () => {
    it('should update showSpinner to false and bomDisplayList after subscribing to boms$', (done) => {
      spyOn(stateServiceStub.boms$, 'subscribe');

      component.assignToProjectControl?.setValue('Project 2');
      component.ngOnInit();

      stateServiceStub.boms$.subscribe(() => {
        expect(component.bomDisplayList).toEqual([mockedBom]);
        expect(component.showSpinner).toBe(false);
        done();
      });
    });

    it('should update showSpinner to false after subscribing when there is at least one error in isLoadBomsFailure$ or isAddNewBomLinesFailure$', () => {
      spyOnProperty(stateServiceStub,  'isAddNewBomLinesFailure$').and.returnValue(of(false));
      spyOnProperty(stateServiceStub,  'isLoadBomsFailure$').and.returnValue(of(true));
      component.assignToProjectControl?.setValue('Project 2');
      component.ngOnInit()
      fixture.detectChanges()

      expect(component.showSpinner).toBe(false)
    });
  });

  describe('allProjects$', () => {
    it('should update projectList and projectDisplayList on allUserProjects$ emission', (done) => {
      spyOn(stateServiceStub.allUserProjects$, 'pipe').and.returnValue(of([mockProject]));

      component.ngOnInit();
      stateServiceStub.allUserProjects$.pipe(take(1)).subscribe(() => {
        expect(component.projectList).toEqual([mockProject]);
        expect(component.projectDisplayList).toEqual([mockProject.name]);
        done();
      });
    });
  });

  describe('submitDisabled', () => {
    it('should return true when the form is invalid', () => {
      component.addBomItemsForm.setErrors({});
      expect(component.submitDisabled).toBe(true);
    });

    it('should return false when the form is valid', () => {
      component.assignToProjectControl.setValue('value');
      component.selectBomControl.setValue('value');

      expect(component.submitDisabled).toBe(false);
    });
  });

  describe('Get', () => {
    it('assignToProjectControl should return FormControl', () => {
      const control = component.assignToProjectControl;
      expect(control).toBeTruthy();
      expect(control?.setValue).toBeTruthy();
    });

    it('selectBomControl should return FormControl', () => {
      const control = component.selectBomControl;
      expect(control).toBeTruthy();
      expect(control?.setValue).toBeTruthy();
    });
  });

  describe('assignedProject', () => {
    beforeEach(() => {
      component.projectList = [
        { id: 1, name: 'Project 1' },
        { id: 2, name: 'Project 2' },
      ];
    });

    it('assignedProjectId should return the correct project ID', () => {
      component.assignToProjectControl?.setValue('Project 2');

      const projectId = component.assignedProjectId;
      expect(projectId).toEqual(2);
    });

    it('assignedProjectId should return undefined for non-existent project', () => {
      component.assignToProjectControl?.setValue('Non-existent Project');

      const projectId = component.assignedProjectId;
      expect(projectId).toBeUndefined();
    });
  });

  describe('onClose', () => {
    it('should emit closePopup emitter and reset a form', () => {
      const emitSpy = spyOn(component.closePopup, 'emit');
      component.assignToProjectControl.setValue('test');

      component.onClose();

      expect(emitSpy).toHaveBeenCalled();
      expect(component.assignToProjectControl.value).toBeNull();
    });
  });

  describe('getBomsByProjectId', () => {
    it('should call selectProject and loadAllBoms, set showSpinner state', () => {
      component.projectList = [mockProject];

      const selectProjectSpy = spyOn(stateServiceStub, 'selectProject');
      const loadAllBomsSpy = spyOn(stateServiceStub, 'loadAllBoms');

      component.assignToProjectControl.setValue(mockProject.name);

      component.getBomsByProjectId();

      expect(component.showSpinner).toBeTruthy();
      expect(selectProjectSpy).toHaveBeenCalled();
      expect(loadAllBomsSpy).toHaveBeenCalledWith(component.assignedProjectId);
    });
  });

  describe('submitForm', () => {
    it('should set showSpinner to true and call projectFacade.bomSelected and emit addNewItems on submitForm()', () => {
      component.bomDisplayList = [mockedBom];

      const bomSelectedSpy = spyOn(stateServiceStub, 'bomSelected');
      const addNewItemsSpy = spyOn(component.addNewItems, 'emit');
      component.selectBomControl.setValue(mockedBom.id);
      component.submitForm();

      expect(component.showSpinner).toBeTruthy();
      expect(bomSelectedSpy).toHaveBeenCalledWith(mockedBom);
      expect(addNewItemsSpy).toHaveBeenCalledWith(mockedBom.id);
    });
  });

  describe('openAddBomPopup', () => {
    it('should set isAddNewBomPopupOpened to false and emit openAddBomPopupTrigger on openAddBomPopup()', () => {
      const openAddBomPopupTriggerSpy = spyOn(component.openAddBomPopupTrigger, 'emit');

      component.openAddBomPopup();

      expect(component.isAddNewBomPopupOpened).toBeFalsy();
      expect(openAddBomPopupTriggerSpy).toHaveBeenCalled();
    });

    it('should set isAddNewBomPopupOpened to false and emit openAddBomPopupTrigger after setTimeout', fakeAsync(() => {
      spyOn(component.openAddBomPopupTrigger, 'emit');

      component.openAddBomPopup();

      expect(component.isAddNewBomPopupOpened).toBe(false);

      tick(500);

      expect(component.isAddNewBomPopupOpened).toBeNull();
      expect(component.openAddBomPopupTrigger.emit).toHaveBeenCalled();
    }));
  });

  describe('setAddBomItemsForm()', () => {
    it('should create the form with assignedProject and selectBom controls', () => {
      component.setAddBomItemsForm();

      expect(component.assignToProjectControl).toBeTruthy();
      expect(component.selectBomControl).toBeTruthy();
    });

    it('should make assignedProject control required', () => {
      component.setAddBomItemsForm();

      expect(component.assignToProjectControl.hasError('required')).toBeTruthy();
    });

    it('should make selectBom control required', () => {
      component.setAddBomItemsForm();

      expect(component.selectBomControl.hasError('required')).toBeTruthy();
    });
  });
});
