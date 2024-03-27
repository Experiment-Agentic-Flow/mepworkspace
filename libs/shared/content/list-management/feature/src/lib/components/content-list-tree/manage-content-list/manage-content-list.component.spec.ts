import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { EMPTY, Subject, of } from 'rxjs';
import { ManageContentListComponent } from './manage-content-list.component';
import { ManageContentListFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList, listAddedEvent, listEditedEvent } from '@hcworkspace/shared/content/list-management/model';
import { MockService } from 'ng-mocks';

describe('ManageContentListComponent', () => {
  let component: ManageContentListComponent;
  let fixture: ComponentFixture<ManageContentListComponent>;

  beforeEach(waitForAsync(() => {
    const manageContentListFacade = MockService(ManageContentListFacade, {
      isListNotUnique$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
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
      providers: [{ provide: ManageContentListFacade, useFactory: () => manageContentListFacade }],
      declarations: [ManageContentListComponent],
    })
      .overrideComponent(ManageContentListComponent, {
        set: {
          providers: [
            {
              provide: ManageContentListFacade,
              useFactory: () => manageContentListFacade,
            },
          ],
        },
      })
      .compileComponents();
  }));

  function initializeComponent() {
    fixture = TestBed.createComponent(ManageContentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('Description', () => {
    it('should create the form with the description value if edit mode is enabled', () => {
      initializeComponent();

      component.isEditModeEnabled = true;
      component.selectedList = { id: '1', description: 'test' } as ContentList;
      component.ngOnInit();

      expect(component.manageListForm.controls.listDescription.value).toBe('test');
    });

    it('should create the form with empty description if edit mode is disabled', () => {
      initializeComponent();

      component.ngOnInit();

      expect(component.manageListForm.controls.listDescription.value).toBe('');
    });
  });

  describe('Add top level list checkbox', () => {
    it('should initialize the form with addTopLevelList set to true if the list is seeded', () => {
      initializeComponent();
      component.selectedList = { id: '1', description: 'test', hasChildren: true, isSeeded: true } as ContentList;

      component.ngOnInit();

      expect(component.manageListForm.controls.addTopLevelList.value).toBe(true);
    });
  });

  describe('closePopUp', () => {
    it('should call closeEstimatePopUp', () => {
      initializeComponent();

      jest.spyOn(component.closePopup, 'emit');

      component.onClosedPopup();

      expect(component.closePopup.emit).toHaveBeenCalled();
    });

    it('should reset the values in the form', () => {
      initializeComponent();

      component.onClosedPopup();

      expect(component.manageListForm.controls.listDescription.value).toBeNull();
      expect(component.manageListForm.controls.addTopLevelList.value).toBeFalsy();
    });

    it('should set isSubmitted to false', () => {
      initializeComponent();

      component.isSubmitted = true;
      component.onClosedPopup();

      expect(component.isSubmitted).toBe(false);
    });
  });

  describe('onSubmit', () => {
    it('should set isSubmitted to true', () => {
      initializeComponent();

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    [true, false].forEach((isRootList) => {
      it('should emit addList event with the list data if the form is valid and edit mode is disabled', () => {
        const mockListData = {
          description: 'listName',
          isRootList,
        } as listAddedEvent;

        initializeComponent();

        component.manageListForm.controls.listDescription.setValue('listName');
        component.manageListForm.controls.addTopLevelList.setValue(isRootList);
        jest.spyOn(component.listAdded, 'emit');
        component.onSubmit();

        expect(component.listAdded.emit).toHaveBeenCalledWith(mockListData);
      });
    });

    it('should emit listEdited event with the list data if the form is valid and edit mode is enabled', () => {
      const mockListData = {
        description: 'listName',
      } as listEditedEvent;

      initializeComponent();

      component.isEditModeEnabled = true;
      component.manageListForm.controls.listDescription.setValue('listName');
      jest.spyOn(component.listEdited, 'emit');
      component.onSubmit();

      expect(component.listEdited.emit).toHaveBeenCalledWith(mockListData);
    });

    it('should not emit listEdited event if the form is invalid and edit mode is enabled', () => {
      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true } as ContentList;
      component.isEditModeEnabled = true;
      jest.spyOn(component.listEdited, 'emit');
      component.onSubmit();

      expect(component.listEdited.emit).not.toHaveBeenCalled();
    });

    it('should not emit listAdded event if the form is invalid and edit mode is disabled', () => {
      initializeComponent();

      jest.spyOn(component.listAdded, 'emit');
      component.onSubmit();

      expect(component.listAdded.emit).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    [' ', null, undefined, ''].forEach((value) => {
      it('should show warning when list name is empty, empty with space, null or undefined', () => {
        initializeComponent();

        const listNameControl = component.manageListForm.controls.listDescription;
        listNameControl.setValue(value);

        component.onSubmit();

        expect(listNameControl.errors).toBeDefined();
        expect(listNameControl.errors.isEmpty).toBe(true);
      });
    });

    it('should show warning when list description already exists at the root level', () => {
      const listNotUniqueSubject = new Subject<any>();
      const manageContentListFacade = TestBed.inject(ManageContentListFacade);
      manageContentListFacade.isListNotUnique$ = listNotUniqueSubject.asObservable();
      initializeComponent();

      const listNameControl = component.manageListForm.controls.listDescription;
      listNameControl.setValue('listName');

      listNotUniqueSubject.next({});

      expect(listNameControl.errors).toBeDefined();
      expect(listNameControl.errors.listExists).toBe(true);
    });

    it('should reset duplication validation error when add top level list checkbox is changed', () => {
      const listNotUniqueSubject = new Subject<any>();
      const manageContentListFacade = TestBed.inject(ManageContentListFacade);
      manageContentListFacade.isListNotUnique$ = listNotUniqueSubject.asObservable();
      initializeComponent();

      listNotUniqueSubject.next({});
      component.onAddTopLevelListChange();

      const listNameControl = component.manageListForm.controls.listDescription;
      expect(listNameControl.errors).toBeNull();
    });

    it('should set the addTopLevelList value to true when the list is seeded', () => {
      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true, isSeeded: true } as ContentList;

      component.onAddTopLevelListChange();

      expect(component.manageListForm.controls.addTopLevelList.value).toBe(true);
    });
  });
});
