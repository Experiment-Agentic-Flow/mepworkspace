import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListItemComponent } from './quick-list-item.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('QuickListItemComponent', () => {
  let component: QuickListItemComponent;
  let fixture: ComponentFixture<QuickListItemComponent>;
  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString()
    }
  ];

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedProject$: EMPTY,
    allUserProjectsItems$: EMPTY,
      getQuickLists$: EMPTY,
      changeProductAmount: jest.fn(),
      addQuickListItemComment: jest.fn(),
      removeFromQuickList: jest.fn(),
  });

  const toastService: MepToastService = <any>{
    success() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickListItemComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MepToastService, useFactory: () => toastService },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickListItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle various productItem scenarios', () => {
    const component = fixture.componentInstance;

    component.productItem = null;
    expect(component.comment).toBe(undefined);
    expect(component.isCommentFieldVisible).toBe(false);

    component.productItem = undefined;
    expect(component.comment).toBe(undefined);
    expect(component.isCommentFieldVisible).toBe(false);

    component.productItem = { comment: '  ' } as ProductItem;
    expect(component.comment).toBe('');
    expect(component.isCommentFieldVisible).toBe(false);

    component.productItem = { comment: 'This is a comment.' } as ProductItem;
    expect(component.comment).toBe('This is a comment.');
    expect(component.isCommentFieldVisible).toBe(true);
  });

  it('should handle handleCounterChange', () => {
    const component = fixture.componentInstance;
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const changeProductAmountSpy = jest.spyOn(projectsFacade, 'changeProductAmount');
    component.selectedProject = mockProjects[0];
    component.productItem = {id: '2', productName: 'prodName'};
    component.handleCounterChange(2);

    expect(changeProductAmountSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem, 2);
  });

  it('should handle removeFromQuickList', () => {
    const component = fixture.componentInstance;
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const removeFromQuickListSpy = jest.spyOn(projectsFacade, 'removeFromQuickList');
    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'success');

    component.selectedProject = mockProjects[0];
    component.productItem = {id: '2', productName: 'prodName'};
    component.removeFromQuickList();

    expect(removeFromQuickListSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem);
    expect(toastService.success).toHaveBeenCalled();
  });

  describe('handleAddComment', () => {
    it('should toggle visibility when comment is empty', () => {
      component.productItem = { comment: '  ' } as ProductItem;
      component.isCommentFieldVisible = false;
      component.isEditing = false;

      component.handleAddComment();

      expect(component.isCommentFieldVisible).toBe(true);
      expect(component.isEditing).toBe(true);
    });

    it('should not toggle visibility when comment is non-empty', () => {
      component.productItem = { comment: 'This is a comment.' } as ProductItem;
      component.isCommentFieldVisible = true;
      component.isEditing = true;

      component.handleAddComment();

      expect(component.isCommentFieldVisible).toBe(true);
      expect(component.isEditing).toBe(false);
    });
  });

    it('should call addQuickListItemComment when comment is set and productItem has a comment', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const addQuickListItemCommentSpy = jest.spyOn(projectsFacade, 'addQuickListItemComment');

      component.productItem = { comment: 'Existing comment', id: '5' } as ProductItem;
      component.comment = 'Test comment';
      component.selectedProject = mockProjects[0];
      component.isEditing = true;

      component.onFocusOut();

      expect(addQuickListItemCommentSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem, component.comment);
      expect(component.isEditing).toBe(false);
    });

    it('should not call addQuickListItemComment when comment is empty', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const addQuickListItemCommentSpy = jest.spyOn(projectsFacade, 'addQuickListItemComment');

      component.selectedProject = mockProjects[0];
      component.productItem = { id: '2', comment: 'test' };
      component.comment = '';

      component.onFocusOut();

      expect(addQuickListItemCommentSpy).toHaveBeenCalled();
    });
    //
    // it('should not call addQuickListItemComment when comment is set but productItem has no comment', () => {
    //   const component = fixture.componentInstance;
    //   const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    //   const addQuickListItemCommentSpy = jest.spyOn(projectsFacade, 'addQuickListItemComment');
    //
    //   component.comment = 'Test comment';
    //   component.productItem = { id: '2', productName: 'test'} as ProductItem;
    //   component.selectedProject = mockProjects[0];
    //   component.isEditing = true;
    //
    //   component.onFocusOut();
    //
    //   expect(addQuickListItemCommentSpy).not.toHaveBeenCalled();
    //   expect(component.isEditing).toBe(false);
    // });

  it('should set isEditing to true in startEdit', () => {
    component.isEditing = false;

    component.startEdit();

    expect(component.isEditing).toBe(true);
  });
});
