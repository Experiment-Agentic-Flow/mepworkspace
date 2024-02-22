import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageContentListComponent } from './manage-content-list.component';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ManageContentListComponent', () => {
  let component: ManageContentListComponent;
  let fixture: ComponentFixture<ManageContentListComponent>;

  beforeEach(async () => {
    let contentListManagementService = MockService(ContentListManagementService);
    contentListManagementService.checkListExists = () => of(false);

    await TestBed.configureTestingModule({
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
      providers: [{ provide: ContentListManagementService, useFactory: () => contentListManagementService }],
      declarations: [ManageContentListComponent],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ManageContentListComponent);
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

      jest.spyOn(component.closePopup, 'emit');

      component.onClosedPopup();

      expect(component.closePopup.emit).toHaveBeenCalled();
    });

    it('should reset the values in the form', () => {
      initializeComponent();

      component.onClosedPopup();

      expect(component.manageListForm.get('listDescription').value).toBeNull();
      expect(component.manageListForm.get('addTopLevelList').value).toBeFalsy();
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

    it('should not close the dialog if the form is invalid', () => {
      initializeComponent();

      jest.spyOn(component.manageListForm, 'valid', 'get').mockReturnValue(false);
      jest.spyOn(component.closePopup, 'emit');

      component.onSubmit();

      expect(component.closePopup.emit).not.toHaveBeenCalled();
    });

    [
      { addTopLevelListCheckboxValue: true, newAddedListParentId: null },
      { addTopLevelListCheckboxValue: false, newAddedListParentId: undefined },
    ].forEach((input) => {
      it('should emit addList event with the list data if the form is valid and edit mode is disabled', () => {
        const mockListData = {
          description: 'listName',
          parentId: input.newAddedListParentId,
        } as ContentList;

        initializeComponent();

        component.manageListForm.get('listDescription').setValue('listName');
        component.manageListForm.get('addTopLevelList').setValue(input.addTopLevelListCheckboxValue);
        jest.spyOn(component.closePopup, 'emit');
        jest.spyOn(component.addList, 'emit');
        component.onSubmit();

        expect(component.addList.emit).toHaveBeenCalledWith(mockListData);
        expect(component.closePopup.emit).toHaveBeenCalled();
      });
    });

    it('should emit editList event with the list data if the form is valid and edit mode is enabled', () => {
      const mockListData = {
        id: '1',
        description: 'listName',
      } as ContentList;

      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true } as ContentList;
      component.isEditModeEnabled = true;
      component.manageListForm.get('listDescription').setValue('listName');
      jest.spyOn(component.closePopup, 'emit');
      jest.spyOn(component.editList, 'emit');
      component.onSubmit();

      expect(component.editList.emit).toHaveBeenCalledWith(mockListData);
      expect(component.closePopup.emit).toHaveBeenCalled();
    });

    it('should not emit editList event if the form is invalid and edit mode is enabled', () => {
      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true } as ContentList;
      component.isEditModeEnabled = true;
      jest.spyOn(component.closePopup, 'emit');
      jest.spyOn(component.editList, 'emit');
      component.onSubmit();

      expect(component.editList.emit).not.toHaveBeenCalled();
      expect(component.closePopup.emit).not.toHaveBeenCalled();
    });

    it('should not emit addList event if the form is invalid and edit mode is disabled', () => {
      initializeComponent();

      jest.spyOn(component.closePopup, 'emit');
      jest.spyOn(component.addList, 'emit');
      component.onSubmit();

      expect(component.addList.emit).not.toHaveBeenCalled();
      expect(component.closePopup.emit).not.toHaveBeenCalled();
    });
  });

  describe('onPopupShown', () => {
    it('should set the list description value to the selected list description if edit mode is enabled', () => {
      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true } as ContentList;
      component.isEditModeEnabled = true;
      component.onPopupShown();

      expect(component.manageListForm.get('listDescription').value).toBe('test');
    });

    it('should set the list description value to null if edit mode is disabled', () => {
      initializeComponent();

      component.selectedList = { id: '1', description: 'test', hasChildren: true } as ContentList;
      component.isEditModeEnabled = false;
      component.onPopupShown();

      expect(component.manageListForm.get('listDescription').value).toEqual('');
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

    describe('list description already exists', () => {
      it('should show warning when list description already exists at the root level', () => {
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        contentListManagementService.checkListExists = () => of(true);
        initializeComponent();
  
        const listNameControl = component.manageListForm.get('listDescription');
        listNameControl.setValue('listName');
  
        component.onSubmit();
  
        expect(listNameControl.errors).toBeDefined();
        expect(listNameControl.errors.listExits).toBe(true);
      });
  
      it('should show warning when list description already exists at the sub level', () => {
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        contentListManagementService.checkListExists = () => of(true);
        initializeComponent();
  
        const listNameControl = component.manageListForm.get('listDescription');
        listNameControl.setValue('listName');
        component.manageListForm.get('addTopLevelList').setValue(false);
  
        component.onSubmit();
  
        expect(listNameControl.errors).toBeDefined();
        expect(listNameControl.errors.listExits).toBe(true);
      });

      // should also verify 'listId' but the way this works is going to be reworked by HON-24982 so ignoring for now
      it('should validate a list exists with specified description, list categories', () => {
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        const checkListExistsSpy = jest.spyOn(contentListManagementService, 'checkListExists').mockReturnValue(of(true));
        initializeComponent();
        component.categories = ['category1', 'category2'];
        const listNameControl = component.manageListForm.get('listDescription');
        listNameControl.setValue('listName');
        fixture.detectChanges();
        
        component.onSubmit();
  
        expect(checkListExistsSpy).toHaveBeenCalledWith('listName', ['category1', 'category2'], undefined);
      });
    });
  });
});
