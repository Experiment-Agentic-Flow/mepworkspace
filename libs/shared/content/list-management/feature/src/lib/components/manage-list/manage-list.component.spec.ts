import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ManageListComponent } from './manage-list.component';
import {
  ContentListManagementService,
  ContentListsFacade,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ManageListComponent', () => {
  let component: ManageListComponent;
  let fixture: ComponentFixture<ManageListComponent>;
  let contentListsFacade: ContentListsFacade;
  let contentListManagementService: ContentListManagementService;

  beforeEach(async () => {
    contentListManagementService = MockService(ContentListManagementService);
    contentListManagementService.checkListExists = () => of(false);

    contentListsFacade = MockService(ContentListsFacade);
    contentListsFacade.contentListLoaded$ = EMPTY;
    contentListsFacade.selectedContentList$ = EMPTY;
    contentListsFacade.items$ = EMPTY;
    contentListsFacade.itemsLoaded$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: ContentListsFacade, useValue: contentListsFacade },
        { provide: ContentListManagementService, useValue: contentListManagementService },
      ],
      declarations: [ManageListComponent],
    }).compileComponents();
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

      spyOn(component.closePopup, 'emit');

      component.closePopUp();

      expect(component.closePopup.emit).toHaveBeenCalled();
    });

    it('should reset the values in the form', () => {
      initializeComponent();

      component.closePopUp();

      expect(component.manageListForm.get('listDescription').value).toBeNull();
      expect(component.manageListForm.get('addTopLevelList').value).toBeFalsy();
    });

    it('should set isOnSubmit to false', () => {
      initializeComponent();

      component.isOnSubmit = true;
      component.closePopUp();

      expect(component.isOnSubmit).toBe(false);
    });
  });

  describe('onSubmit', () => {
    it('should set isOnSubmit to true', () => {
      initializeComponent();

      component.onSubmit();

      expect(component.isOnSubmit).toBe(true);
    });

    it('should not close the dialog if the form is invalid', () => {
      initializeComponent();

      spyOnProperty(component.manageListForm, 'valid').and.returnValue(false);
      spyOn(component.closePopup, 'emit');

      component.onSubmit();

      expect(component.closePopup.emit).not.toHaveBeenCalled();
    });

    it('should emit the value if the form is valid and close the dialog', () => {
      const mockListData = {
        description: 'listName',
        parentId: undefined,
      } as ContentList;

      initializeComponent();

      component.manageListForm.get('listDescription').setValue('listName');
      component.manageListForm.get('addTopLevelList').setValue(true);
      spyOn(component.closePopup, 'emit');
      spyOn(component.addList, 'emit');
      component.onSubmit();

      expect(component.addList.emit).toHaveBeenCalledWith(mockListData);
      expect(component.closePopup.emit).toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    [' ', null, undefined, ''].forEach((value) => {
      it('should show warning when list name is empty, empty with space, null or undefined', () => {
        initializeComponent();

        const listNameControl = component.manageListForm.get('listDescription');
        listNameControl.setValue(value);

        component.onSubmit();

        expect(listNameControl.errors).toBeDefined();
        expect(listNameControl.errors.isEmpty).toBe(true);
      });
    });

    it('should show warning when list description already exists at the root level', () => {
      contentListManagementService.checkListExists = () => of(true);
      initializeComponent();

      const listNameControl = component.manageListForm.get('listDescription');
      listNameControl.setValue('listName');

      component.onSubmit();

      expect(listNameControl.errors).toBeDefined();
      expect(listNameControl.errors.listExits).toBe(true);
    });

    it('should show warning when list description already exists at the sub level', () => {
      contentListManagementService.checkListExists = () => of(true);
      initializeComponent();

      const listNameControl = component.manageListForm.get('listDescription');
      listNameControl.setValue('listName');
      component.manageListForm.get('addTopLevelList').setValue(false);

      component.onSubmit();

      expect(listNameControl.errors).toBeDefined();
      expect(listNameControl.errors.listExits).toBe(true);
    });
  });
  //     it('addNewFolder should emit new folder data for top level folder and the folder name is trimmed', () => {
  //       const mockFolderData = {
  //         topLevelFolder: true,
  //         folderName: 'foldername',
  //       };
  //       initializeComponent();

  //       component.manageFolderForm.get('folderName').setValue('foldername    ');
  //       component.manageFolderForm.get('addTopLevelFolder').setValue(true);
  //       spyOn(component.folderAdded, 'emit');

  //       component.addNewFolder();

  //       expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
  //     });

  //     it('addNewFolder should emit new folder data for top subFolder and the folder name is trimmed', () => {
  //       const mockFolderData = {
  //         topLevelFolder: false,
  //         folderName: 'foldername',
  //       };
  //       initializeComponent();

  //       component.parentFolder = {
  //         id: '123',
  //         parentId: null,
  //         path: 'pp',
  //         folderName: 'parentname',
  //         hasItems: false,
  //       };
  //       component.manageFolderForm.get('folderName').setValue('foldername   ');
  //       component.manageFolderForm.get('addTopLevelFolder').setValue(false);
  //       spyOn(component.folderAdded, 'emit');

  //       component.addNewFolder();

  //       expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
  //     });
  //   });

  //   it('closePopUp function is not called if the status is not Done', () => {
  //     initializeComponent();
  //     const assembliesFacade = TestBed.inject(AssembliesFacade);
  //     assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.None);
  //     spyOn(component.closeManageFolderPopUp, 'emit');

  //     component.ngOnInit();
  //     expect(component.closeManageFolderPopUp.emit).not.toHaveBeenCalledWith(false);
  //   });

  //   it('closePopUp function is called if the status is Done', () => {
  //     initializeComponent();
  //     const assembliesFacade = TestBed.inject(AssembliesFacade);
  //     assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.Done);
  //     spyOn(component.closeManageFolderPopUp, 'emit');

  //     component.ngOnInit();
  //     expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
  //   });

  //   [
  //     { error: null },
  //     { error: undefined },
  //     { error: { errors: null } },
  //     { error: { errors: { FolderName: '' } } },
  //     { error: { errors: { FolderName: [] } } },
  //   ].forEach((serverError) => {
  //     it(`errorKey is null when the assembliesFacade.error is ${JSON.stringify(serverError)}`, () => {
  //       const fixture = TestBed.createComponent(ManageFolderComponent);
  //       const component = fixture.componentInstance;
  //       const assembliesFacade = TestBed.inject(AssembliesFacade);
  //       assembliesFacade.error$ = of(serverError);

  //       component.ngOnInit();
  //       expect(component.errorKey).toBeNull();
  //     });
  //   });

  //   it('errorKey should be set accordingly when the assembliesFacade.error is not null', () => {
  //     initializeComponent();

  //     const assembliesFacade = TestBed.inject(AssembliesFacade);
  //     const serverError = { error: { errors: { FolderName: ['errorMessageKey'] } } };
  //     assembliesFacade.error$ = of(serverError);

  //     component.ngOnInit();
  //     expect(component.errorKey).toEqual('assemblies.manageFolder.errorMessageKey');
  //   });
  // });

  // describe('get() showWarningForInvalidFolderName', () => {
  //   using
  //     .cases([''], [' '], [null], [undefined])
  //     .it(
  //       'folderName should show warning when folder name is empty, empty with space, null or undefined and create button/enter is pressed',
  //       (folderName) => {
  //         initializeComponent();

  //         const folderNameControl = component.manageFolderForm.get('folderName');
  //         folderNameControl.setValue(folderName);
  //         component.isOnSubmit = true;

  //         expect(folderNameControl.errors).toBeDefined();
  //         expect(component.showWarningForInvalidFolderName).toBe(true);
  //       }
  //     );
  //   using
  //     .cases([''], [' '], [null], [undefined])
  //     .it(
  //       'folderName should not show warning when folder name is empty, empty with space, null or undefined and create button/enter is not pressed',
  //       (folderName) => {
  //         initializeComponent();

  //         const folderNameControl = component.manageFolderForm.get('folderName');
  //         folderNameControl.setValue(folderName);

  //         expect(folderNameControl.errors).toBeDefined();
  //         expect(component.showWarningForInvalidFolderName).toBeFalsy();
  //       }
  //     );
});
