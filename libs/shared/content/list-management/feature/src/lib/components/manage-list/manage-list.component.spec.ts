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
});
