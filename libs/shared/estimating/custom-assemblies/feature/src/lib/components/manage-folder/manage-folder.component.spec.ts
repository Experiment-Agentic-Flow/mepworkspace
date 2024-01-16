import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageFolderComponent } from './manage-folder.component';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ManageFolderComponent', () => {
  let component: ManageFolderComponent;
  let fixture: ComponentFixture<ManageFolderComponent>;

  beforeEach(async () => {
    const assembliesFacadeStub = <AssembliesFacade> {
      selectedFolder$: of({} as AssemblyFolder),
      saveFolderStatus$: of(FolderStatusMode.Done),
      error$: of({}),
      resetError() {},
      get isSpinnerVisible$() {
        return of(false);
      },
    };

    await TestBed.configureTestingModule({
      imports: [ManageFolderComponent,
        MockModule(SharedUserInterfaceMepDialogModule),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        MockModule(SharedEstimatingUserInterfaceIndustryToolbarModule),
        DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      ],
    }).compileComponents();
    
    TestBed.overrideComponent(ManageFolderComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ManageFolderComponent);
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

      jest.spyOn(component.closeManageFolderPopUp, 'emit');

      component.closePopUp();

      expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
    });

    it('should reset the values in the form', () => {
      initializeComponent();

      component.closePopUp();

      expect(component.manageFolderForm.get('folderName').value).toBeNull();
      expect(component.manageFolderForm.get('addTopLevelFolder').value).toBeFalsy();
    });

    it('should set isOnSubmit to false', () => {
      initializeComponent();

      component.isOnSubmit = true;
      component.closePopUp();

      expect(component.isOnSubmit).toBe(false);
    });
  });

  describe('get() showWarningForInvalidFolderName', () => {
    test.each([[''],[' '], [null], [undefined]]) 
      (
        'folderName should show warning when folder name is empty, empty with space, null or undefined and create button/enter is pressed',
        (folderName) => {
          initializeComponent();

          const folderNameControl = component.manageFolderForm.get('folderName');
          folderNameControl.setValue(folderName);
          component.isOnSubmit = true;

          expect(folderNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidFolderName).toBe(true);
        }
      );
    test.each([[''],[' '], [null], [undefined]]) 
      (
        'folderName should not show warning when folder name is empty, empty with space, null or undefined and create button/enter is not pressed',
        (folderName) => {
          initializeComponent();

          const folderNameControl = component.manageFolderForm.get('folderName');
          folderNameControl.setValue(folderName);

          expect(folderNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidFolderName).toBeFalsy();
        }
      );
  });

  describe('onSubmit', () => {
    it('should set isOnSubmit to true', () => {
      initializeComponent();

      component.manageFolderForm.get('folderName').setValue('foldername');
      jest.spyOn(component.manageFolderForm, 'invalid', 'get').mockReturnValue(true);

      component.isOnSubmit = false;
      component.onSubmit();

      expect(component.isOnSubmit).toBe(true);
    });

    it('should not close the dialog if the form is invalid', () => {
      initializeComponent();

      component.manageFolderForm.get('folderName').setValue('foldername');
      jest.spyOn(component.manageFolderForm, 'invalid', 'get').mockReturnValue(true);
      jest.spyOn(component.closeManageFolderPopUp, 'emit');

      component.onSubmit();

      expect(component.closeManageFolderPopUp.emit).not.toHaveBeenCalledWith(false);
    });

    it('should emit the value if the form is valid', () => {
      const mockFolderData = {
        topLevelFolder: true,
        folderName: 'foldername',
      };
      initializeComponent();

      component.manageFolderForm.get('folderName').setValue('foldername');
      component.manageFolderForm.get('addTopLevelFolder').setValue(true);
      jest.spyOn(component.folderAdded, 'emit');
      component.onSubmit();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });

    it('should call editFolder if a folder is being edited ', () => {
      initializeComponent();
      component.isEditFolder = true;
      const spy = jest.spyOn(component, 'editFolder');
      component.manageFolderForm.get('folderName').setValue('foldername');
      jest.spyOn(component.manageFolderForm, 'invalid', 'get').mockReturnValue(false);

      component.onSubmit();

      expect(spy).toHaveBeenCalled();
    });

    it('should call addNewFolder if a new folder is added ', () => {
      initializeComponent();
      component.isEditFolder = false;
      const spy = jest.spyOn(component, 'addNewFolder');
      component.manageFolderForm.get('folderName').setValue('foldername');
      jest.spyOn(component.manageFolderForm, 'invalid', 'get').mockReturnValue(false);

      component.onSubmit();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('addNewFolder', () => {
    it('addNewFolder should emit new folder data for top level folder and the folder name is trimmed', () => {
      const mockFolderData = {
        topLevelFolder: true,
        folderName: 'foldername',
      };
      initializeComponent();

      component.manageFolderForm.get('folderName').setValue('foldername    ');
      component.manageFolderForm.get('addTopLevelFolder').setValue(true);
      jest.spyOn(component.folderAdded, 'emit');

      component.addNewFolder();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });

    it('addNewFolder should emit new folder data for top subFolder and the folder name is trimmed', () => {
      const mockFolderData = {
        topLevelFolder: false,
        folderName: 'foldername',
      };
      initializeComponent();

      component.parentFolder = {
        id: '123',
        parentId: null,
        path: 'pp',
        folderName: 'parentname',
        hasItems: false,
      };
      component.manageFolderForm.get('folderName').setValue('foldername   ');
      component.manageFolderForm.get('addTopLevelFolder').setValue(false);
      jest.spyOn(component.folderAdded, 'emit');

      component.addNewFolder();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });
  });

  describe('onPopupHiding', () => {
    it('onPopupHiding should reset error and close popup', () => {
      initializeComponent();
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = jest.spyOn(assembliesFacade, 'resetError');
      jest.spyOn(component.closeManageFolderPopUp, 'emit');

      component.onPopupHiding();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
      expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('onFolderNameKeyPress', () => {
    it('onFolderNameKeyPress should reset error and set errorKey to null', () => {
      initializeComponent();
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = jest.spyOn(assembliesFacade, 'resetError');

      component.onFolderNameKeyPress();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
    });
  });

  it('closePopUp function is not called if the status is not Done', () => {
    initializeComponent();
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.None);
    jest.spyOn(component.closeManageFolderPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageFolderPopUp.emit).not.toHaveBeenCalledWith(false);
  });

  it('closePopUp function is called if the status is Done', () => {
    initializeComponent();
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.Done);
    jest.spyOn(component.closeManageFolderPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
  });

  [
    { error: null },
    { error: undefined },
    { error: { errors: null } },
    { error: { errors: { FolderName: '' } } },
    { error: { errors: { FolderName: [] } } },
  ].forEach((serverError) => {
    it(`errorKey is null when the assembliesFacade.error is ${JSON.stringify(serverError)}`, () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.error$ = of(serverError);

      component.ngOnInit();
      expect(component.errorKey).toBeNull();
    });
  });

  it('errorKey should be set accordingly when the assembliesFacade.error is not null', () => {
    initializeComponent();

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const serverError = { error: { errors: { FolderName: ['errorMessageKey'] } } };
    assembliesFacade.error$ = of(serverError);

    component.ngOnInit();
    expect(component.errorKey).toEqual('assemblies.manageFolder.errorMessageKey');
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

  describe('editFolder', () => {
    it('should emit new folder name and the folder name is trimmed', () => {
      const mockFolderName = 'new';
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.manageFolderForm.get('folderName').setValue('new   ');
      jest.spyOn(component.folderEdited, 'emit');

      component.editFolder();

      expect(component.folderEdited.emit).toHaveBeenCalledWith(mockFolderName);
    });
  });

  describe('ngOnChanges', () => {
    it('should set the name of the edited folder in the edit dialog', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const folderNameControl = component.manageFolderForm.get('folderName');
      folderNameControl.setValue('old');
      component.isEditFolder = true;
      component.parentFolder = {
        id: '123',
        parentId: null,
        path: 'pp',
        folderName: 'new',
        hasItems: false,
      };

      component.ngOnChanges();
      fixture.detectChanges();

      expect(component.manageFolderForm.get('folderName').value).toBe('new');
      expect(component.isDisabledSaveButton).toBeTruthy();
    });
  });

  it('save button should be enabled when the value is not the same with current value', fakeAsync(() => {
    const fixture = TestBed.createComponent(ManageFolderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isEditFolder = true;
    component.parentFolder = {
      id: '123',
      parentId: null,
      path: 'pp',
      folderName: 'folderNameTest',
      hasItems: false,
    };

    fixture.detectChanges();
    component.ngOnChanges();
    let folderNameControl = component.manageFolderForm.get('folderName');
    expect(component.isDisabledSaveButton).toBe(true);

    folderNameControl.setValue('folderNameTest1');
    fixture.detectChanges();
    tick(500);
    expect(component.isDisabledSaveButton).toBe(false);
  }));
});
