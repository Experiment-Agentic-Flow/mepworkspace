
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/assemblies/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import { ManageFolderComponent } from './manage-folder.component';

describe('ManageFolderComponent', () => {
  let component: ManageFolderComponent;
  let fixture: ComponentFixture<ManageFolderComponent>;

  const assembliesFacadeStub = {
    selectedFolder$: of({} as AssemblyFolder),
    saveFolderStatus$: of(FolderStatusMode.Done),
    error$: of({}),
    resetError() { },
  } as AssembliesFacade;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      ],
      declarations: [ManageFolderComponent],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(ManageFolderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('closePopUp', () => {
    it('should call closeEstimatePopUp', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component.closeManageFolderPopUp, 'emit');

      component.closePopUp();

      expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
    });

    it('should reset the values in the form', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.closePopUp();

      expect(component.manageFolderForm.get('folderName').value).toBeNull();
      expect(component.manageFolderForm.get('addTopLevelFolder').value).toBeFalsy();
    });

    it('should set isOnSubmit to false', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isOnSubmit = true;
      component.closePopUp();

      expect(component.isOnSubmit).toBe(false);
    });
  });

  describe('get() showWarningForInvalidFolderName', () => {
    using
      .cases([''], [' '], [null], [undefined])
      .it(
        'estimateName should show warning when folder name is empty, empty with space, null or undefined and create button/enter is pressed',
        (estimateName) => {
          const fixture = TestBed.createComponent(ManageFolderComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          const folderNameControl = component.manageFolderForm.get('folderName');
          folderNameControl.setValue(estimateName);
          component.isOnSubmit = true;

          expect(folderNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidFolderName).toBe(true);
        }
      );
    using
      .cases([''], [' '], [null], [undefined])
      .it(
        'estimateName should not show warning when folder name is empty, empty with space, null or undefined and create button/enter is not pressed',
        (estimateName) => {
          const fixture = TestBed.createComponent(ManageFolderComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          const folderNameControl = component.manageFolderForm.get('folderName');
          folderNameControl.setValue(estimateName);

          expect(folderNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidFolderName).toBeFalsy();
        }
      );
  });

  describe('onSubmit', () => {
    it('should set isOnSubmit to true', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.manageFolderForm.get('folderName').setValue('foldername');
      spyOnProperty(component.manageFolderForm, 'invalid').and.returnValue(true);

      component.isOnSubmit = false;
      component.onSubmit();

      expect(component.isOnSubmit).toBe(true);
    });

    it('should not close the dialog if the form is invalid', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.manageFolderForm.get('folderName').setValue('foldername');
      spyOnProperty(component.manageFolderForm, 'invalid').and.returnValue(true);
      spyOn(component.closeManageFolderPopUp, 'emit');

      component.onSubmit();

      expect(component.closeManageFolderPopUp.emit).not.toHaveBeenCalledWith(false);
    });

    it('should emit the value if the form is valid', () => {
      const mockFolderData = {
        topLevelFolder: true,
        folderName: 'foldername'
      }
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.manageFolderForm.get('folderName').setValue('foldername');
      component.manageFolderForm.get('addTopLevelFolder').setValue(true);
      spyOn(component.folderAdded, 'emit');
      component.onSubmit();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });
  });

  describe('addNewFolder', () => {
    it('addNewFolder should emit new folder data for top level folder', () => {
      const mockFolderData = {
        topLevelFolder: true,
        folderName: 'foldername'
      }
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.manageFolderForm.get('folderName').setValue('foldername');
      component.manageFolderForm.get('addTopLevelFolder').setValue(true);
      spyOn(component.folderAdded, 'emit');

      component.addNewFolder();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });

    it('addNewFolder should emit new folder data for top subFolder', () => {
      const mockFolderData = {
        topLevelFolder: false,
        folderName: 'foldername'
      }
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.parentFolder = {
        id: '123', parentId: null,
        path: "\pp",
        folderName: 'parentname',
        hasItems: false
      };
      component.manageFolderForm.get('folderName').setValue('foldername');
      component.manageFolderForm.get('addTopLevelFolder').setValue(false);
      spyOn(component.folderAdded, 'emit');

      component.addNewFolder();

      expect(component.folderAdded.emit).toHaveBeenCalledWith(mockFolderData);
    });
  });

  describe('onPopupHiding', () => {
    it('onPopupHiding should reset error and close popup', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = spyOn(assembliesFacade, 'resetError');
      spyOn(component.closeManageFolderPopUp, 'emit');
      fixture.detectChanges();

      component.onPopupHiding();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
      expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
    });
  })

  describe('onFolderNameKeyPress', () => {
    it('onFolderNameKeyPress should reset error and set errorKey to null', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = spyOn(assembliesFacade, 'resetError');
      fixture.detectChanges();

      component.onFolderNameKeyPress();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
    });
  })

  it('closePopUp function is not called if the status is not Done', () => {
    const fixture = TestBed.createComponent(ManageFolderComponent);
    const component = fixture.componentInstance;
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.None)
    spyOn(component.closeManageFolderPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageFolderPopUp.emit).not.toHaveBeenCalledWith(false);
  });

  it('closePopUp function is called if the status is Done', () => {
    const fixture = TestBed.createComponent(ManageFolderComponent);
    const component = fixture.componentInstance;
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.saveFolderStatus$ = of(FolderStatusMode.Done)
    spyOn(component.closeManageFolderPopUp, 'emit');

    component.ngOnInit();
    expect(component.closeManageFolderPopUp.emit).toHaveBeenCalledWith(false);
  });

  it('errorKey is null when the assembliesFacade.error is null', () => {
    const fixture = TestBed.createComponent(ManageFolderComponent);
    const component = fixture.componentInstance;

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.error$ = of(null);

    component.ngOnInit();
    expect(component.errorKey).toBeNull();
  });

  it('errorKey should be set accordingly when the assembliesFacade.error is not null', () => {
    const fixture = TestBed.createComponent(ManageFolderComponent);
    const component = fixture.componentInstance;

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const serverError = { error: { errors: { "FolderName": ["errorMessageKey"] } } }
    assembliesFacade.error$ = of(serverError);

    component.ngOnInit();
    expect(component.errorKey).toEqual("assemblies.manageFolder.errorMessageKey");
  });

  describe('onResetError', () => {
    it('onResetError should reset error and set errorKey to null', () => {
      const fixture = TestBed.createComponent(ManageFolderComponent);
      const component = fixture.componentInstance;
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyResetError = spyOn(assembliesFacade, 'resetError');
      fixture.detectChanges();

      component.onResetError();

      expect(spyResetError).toHaveBeenCalled();
      expect(component.errorKey).toBeNull();
    });
  })

});
