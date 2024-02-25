import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ListStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DevExtremeModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageListComponent } from './manage-list.component';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('ManageListComponent', () => {
  let component: ManageListComponent;
  let fixture: ComponentFixture<ManageListComponent>;

  beforeEach(async () => {
    const assembliesFacadeStub = <AssembliesFacade> {
      selectedList$: of({} as ContentList),
      saveListStatus$: of(ListStatusMode.Done),
      error$: of({}),
      resetError() {},
      get isSpinnerVisible$() {
        return of(false);
      },
    };

    await TestBed.configureTestingModule({
      imports: [ManageListComponent,
        MockModule(SharedUserInterfaceMepDialogModule),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        MockModule(SharedEstimatingUserInterfaceIndustryToolbarModule),
        DevExtremeModule, FormsModule, ReactiveFormsModule],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      ],
    }).compileComponents();
    
    TestBed.overrideComponent(ManageListComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ManageListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('closePopUp', () => {
    it('should call closeEstimatePopUp', () => {
      initializeComponent();

      jest.spyOn(component.closeManageListPopUp, 'emit');

      component.closePopUp();

      expect(component.closeManageListPopUp.emit).toHaveBeenCalledWith(false);
    });

    it('should reset the values in the form', () => {
      initializeComponent();

      component.closePopUp();

      expect(component.manageListForm.get('listName').value).toBeNull();
      expect(component.manageListForm.get('addTopLevelList').value).toBeFalsy();
    });

    it('should set isOnSubmit to false', () => {
      initializeComponent();

      component.isOnSubmit = true;
      component.closePopUp();

      expect(component.isOnSubmit).toBe(false);
    });
  });

  describe('get() showWarningForInvalidListName', () => {
    test.each([[''],[' '], [null], [undefined]]) 
      (
        'description should show warning when list name is empty, empty with space, null or undefined and create button/enter is pressed',
        (description) => {
          initializeComponent();

          const descriptionControl = component.manageListForm.get('listName');
          descriptionControl.setValue(description);
          component.isOnSubmit = true;

          expect(descriptionControl.errors).toBeDefined();
          expect(component.showWarningForInvalidListName).toBe(true);
        }
      );
    test.each([[''],[' '], [null], [undefined]]) 
      (
        'description should not show warning when list name is empty, empty with space, null or undefined and create button/enter is not pressed',
        (description) => {
          initializeComponent();

          const descriptionControl = component.manageListForm.get('listName');
          descriptionControl.setValue(description);

          expect(descriptionControl.errors).toBeDefined();
          expect(component.showWarningForInvalidListName).toBeFalsy();
        }
      );
  });

  describe('onSubmit', () => {
    it('should set isOnSubmit to true', () => {
      initializeComponent();

      component.manageListForm.get('listName').setValue('listname');
      jest.spyOn(component.manageListForm, 'invalid', 'get').mockReturnValue(true);

      component.isOnSubmit = false;
      component.onSubmit();

      expect(component.isOnSubmit).toBe(true);
    });

    it('should not close the dialog if the form is invalid', () => {
      initializeComponent();

      component.manageListForm.get('listName').setValue('listname');
      jest.spyOn(component.manageListForm, 'invalid', 'get').mockReturnValue(true);
      jest.spyOn(component.closeManageListPopUp, 'emit');

      component.onSubmit();

      expect(component.closeManageListPopUp.emit).not.toHaveBeenCalledWith(false);
    });

    it('should emit the value if the form is valid', () => {
      const mockListData = {
        topLevelList: true,
        listName: 'listname',
      };
      initializeComponent();

      component.manageListForm.get('listName').setValue('listname');
      component.manageListForm.get('addTopLevelList').setValue(true);
      jest.spyOn(component.listAdded, 'emit');
      component.onSubmit();

      expect(component.listAdded.emit).toHaveBeenCalledWith(mockListData);
    });

    it('should call editList if a list is being edited ', () => {
      initializeComponent();
      component.isEditList = true;
      const spy = jest.spyOn(component, 'editList');
      component.manageListForm.get('listName').setValue('listname');
      jest.spyOn(component.manageListForm, 'invalid', 'get').mockReturnValue(false);

      component.onSubmit();

      expect(spy).toHaveBeenCalled();
    });

    it('should call addNewList if a new list is added ', () => {
      initializeComponent();
      component.isEditList = false;
      const spy = jest.spyOn(component, 'addNewList');
      component.manageListForm.get('listName').setValue('listname');
      jest.spyOn(component.manageListForm, 'invalid', 'get').mockReturnValue(false);

      component.onSubmit();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('addNewList', () => {
    it('addNewList should emit new list data for top level list and the list name is trimmed', () => {
      const mockListData = {
        topLevelList: true,
        listName: 'listname',
      };
      initializeComponent();

      component.manageListForm.get('listName').setValue('listname    ');
      component.manageListForm.get('addTopLevelList').setValue(true);
      jest.spyOn(component.listAdded, 'emit');

      component.addNewList();

      expect(component.listAdded.emit).toHaveBeenCalledWith(mockListData);
    });

    it('addNewList should emit new list data for top subList and the list name is trimmed', () => {
      const mockListData = {
        topLevelList: false,
        listName: 'listname',
      };
      initializeComponent();

      component.parentList = {
        id: '123',
        parentId: null,
        isSeeded: false,
        description: 'parentname',
        hasChildren: false,
      };
      component.manageListForm.get('listName').setValue('listname   ');
      component.manageListForm.get('addTopLevelList').setValue(false);
      jest.spyOn(component.listAdded, 'emit');

      component.addNewList();

      expect(component.listAdded.emit).toHaveBeenCalledWith(mockListData);
    });
  });

  describe('onPopupHiding', () => {
    it('onPopupHiding should reset error and close popup', () => {
      initializeComponent();
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = jest.spyOn(assembliesFacade, 'resetError');
      jest.spyOn(component.closeManageListPopUp, 'emit');

      component.onPopupHiding();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
      expect(component.closeManageListPopUp.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('onListNameKeyPress', () => {
    it('onListNameKeyPress should reset error and set errorKey to null', () => {
      initializeComponent();
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = jest.spyOn(assembliesFacade, 'resetError');

      component.onListNameKeyPress();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
    });
  });

  it('closePopUp function is not called if the status is not Done', () => {
    initializeComponent();
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveListStatus$ = of(ListStatusMode.None);
    jest.spyOn(component.closeManageListPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageListPopUp.emit).not.toHaveBeenCalledWith(false);
  });

  it('closePopUp function is called if the status is Done', () => {
    initializeComponent();
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveListStatus$ = of(ListStatusMode.Done);
    jest.spyOn(component.closeManageListPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageListPopUp.emit).toHaveBeenCalledWith(false);
  });

  [
    { error: null },
    { error: undefined },
    { error: { errors: null } },
    { error: { errors: { ListName: '' } } },
    { error: { errors: { ListName: [] } } },
  ].forEach((serverError) => {
    it(`errorKey is null when the assembliesFacade.error is ${JSON.stringify(serverError)}`, () => {
      const fixture = TestBed.createComponent(ManageListComponent);
      const component = fixture.componentInstance;
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.error$ = of(serverError);

      component.ngOnInit();
      expect(component.errorKey).toBeNull();
    });
  });

  it('errorKey should be set accordingly when assembliesFacade.error is not null', () => {
    initializeComponent();

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const serverError = 'uniqueListNameRequired';
    assembliesFacade.error$ = of(serverError);

    component.ngOnInit();
    expect(component.errorKey).toEqual('assemblies.manageList.uniqueListNameRequired');
  });

  it('errorKey should be set according to the error message when assembliesFacade.error is not null', () => {
    initializeComponent();

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const serverError = { message: 'errorMessage' };
    assembliesFacade.error$ = of(serverError);

    component.ngOnInit();
    expect(component.errorKey).toEqual('errorMessage');
  });

  describe('onResetError', () => {
    it('onResetError should reset error and set errorKey to null', () => {
      initializeComponent();
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = jest.spyOn(assembliesFacade, 'resetError');

      component.onResetError();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
    });
  });

  describe('editList', () => {
    it('should emit new list name and the list name is trimmed', () => {
      const mockListName = 'new';
      const fixture = TestBed.createComponent(ManageListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.manageListForm.get('listName').setValue('new   ');
      jest.spyOn(component.listEdited, 'emit');

      component.editList();

      expect(component.listEdited.emit).toHaveBeenCalledWith(mockListName);
    });
  });

  describe('ngOnChanges', () => {
    it('should set the name of the edited list in the edit dialog', () => {
      const fixture = TestBed.createComponent(ManageListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const descriptionControl = component.manageListForm.get('listName');
      descriptionControl.setValue('old');
      component.isEditList = true;
      component.parentList = {
        id: '123',
        parentId: null,
        isSeeded: false,
        description: 'new',
        hasChildren: false,
      };

      component.ngOnChanges();
      fixture.detectChanges();

      expect(component.manageListForm.get('listName').value).toBe('new');
      expect(component.isDisabledSaveButton).toBeTruthy();
    });
  });

  it('save button should be enabled when the value is not the same with current value', fakeAsync(() => {
    const fixture = TestBed.createComponent(ManageListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isEditList = true;
    component.parentList = {
      id: '123',
      parentId: null,
      isSeeded: false,
      description: 'descriptionTest',
      hasChildren: false,
    };

    fixture.detectChanges();
    component.ngOnChanges();
    let descriptionControl = component.manageListForm.get('listName');
    expect(component.isDisabledSaveButton).toBe(true);

    descriptionControl.setValue('descriptionTest1');
    fixture.detectChanges();
    tick(500);
    expect(component.isDisabledSaveButton).toBe(false);
  }));
});
