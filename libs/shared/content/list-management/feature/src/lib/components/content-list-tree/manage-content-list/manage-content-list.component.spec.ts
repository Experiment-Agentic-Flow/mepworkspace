import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DevExtremeModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ManageContentListComponent } from './manage-content-list.component';
import {
  ContentListManagementService,
  ContentListsFacade,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ManageContentListComponent', () => {
  let component: ManageContentListComponent;
  let fixture: ComponentFixture<ManageContentListComponent>;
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

    it('should set isSubmitted to false', () => {
      initializeComponent();

      component.isSubmitted = true;
      component.closePopUp();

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
});
