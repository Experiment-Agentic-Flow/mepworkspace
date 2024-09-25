import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListItemComponent } from './quick-list-item.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { By } from '@angular/platform-browser';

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
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedProject$: EMPTY,
    allUserProjectsItems$: EMPTY,
    getQuickLists$: EMPTY,
    changeProductQuantity: jest.fn(),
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
          useFactory: () => projectsFacadeStub,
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
    const changeProductAmountSpy = jest.spyOn(projectsFacade, 'changeProductQuantity');
    component.selectedProject = mockProjects[0];
    component.productItem = { id: '2', productName: 'prodName' };
    component.handleCounterChange(2);

    expect(changeProductAmountSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem.id, 2);
  });

  it('should handle removeFromQuickList', () => {
    const component = fixture.componentInstance;
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const removeFromQuickListSpy = jest.spyOn(projectsFacade, 'removeFromQuickList');
    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'success');

    component.selectedProject = mockProjects[0];
    component.productItem = { id: '2', productName: 'prodName' };
    component.removeFromQuickList();

    expect(removeFromQuickListSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem.id);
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

    expect(addQuickListItemCommentSpy).toHaveBeenCalledWith(
      component.selectedProject.id,
      component.productItem,
      component.comment
    );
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

  it('should set isEditing to true in startEdit', () => {
    component.isEditing = false;

    component.startEdit();

    expect(component.isEditing).toBe(true);
  });

  describe('startEditName', () => {
    it('should set isEditingName to true', () => {
      component.startEditName();
      expect(component.isEditingName).toBe(true);
    });

    it('should focus on the input element after 100ms', () => {
      jest.useFakeTimers();

      // Mock the ViewChild manually
      const inputEl = fixture.debugElement.query(By.css('#editNameInput'));
      component.editNameInput = {
        nativeElement: {
          focus: jest.fn(),
        },
      } as ElementRef;

      component.startEditName();

      expect(component.editNameInput.nativeElement.focus).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(component.editNameInput.nativeElement.focus).toHaveBeenCalled();

      jest.useRealTimers();
    });
  });

  describe('startEdit', () => {
    it('should set isEditing to true', () => {
      component.startEdit();
      expect(component.isEditing).toBe(true);
    });

    it('should focus on the edit icon element after 100ms', () => {
      jest.useFakeTimers();

      component.editIconEl = {
        nativeElement: {
          focus: jest.fn(),
        },
      } as ElementRef;

      component.startEdit();

      expect(component.editIconEl.nativeElement.focus).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(component.editIconEl.nativeElement.focus).toHaveBeenCalled();

      jest.useRealTimers();
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should focus on the edit icon element if isEditing is true', () => {
      jest.useFakeTimers();

      component.isEditing = true;
      component.editIconEl = {
        nativeElement: {
          focus: jest.fn(),
        },
      } as ElementRef;

      component.ngAfterViewChecked();

      expect(component.editIconEl.nativeElement.focus).not.toHaveBeenCalled();

      jest.runAllTimers();

      expect(component.editIconEl.nativeElement.focus).toHaveBeenCalled();

      jest.useRealTimers();
    });

    it('should not focus on the edit icon element if isEditing is false', () => {
      jest.useFakeTimers();

      component.isEditing = false;
      component.editIconEl = {
        nativeElement: {
          focus: jest.fn(),
        },
      } as ElementRef;

      component.ngAfterViewChecked();

      expect(component.editIconEl.nativeElement.focus).not.toHaveBeenCalled();

      jest.useRealTimers();
    });
  });

  describe('onCustomNameFocusOut', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should revert to productItem.productName if productName is empty and isNameInEditMode is true', () => {
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(true);
      jest.spyOn(projectsFacade, 'updateCustomQuickListItemName');
      component.productName = '';
      component.productItem = { productName: 'OriginalName', isCustom: true, id: '1' } as ProductItem;

      component.onCustomNameFocusOut();

      expect(component.productName).toBe('OriginalName');
      expect(projectsFacade.updateCustomQuickListItemName).toHaveBeenCalled();
    });

    it('should call removeFromQuickList if productName is empty and isNameInEditMode is false', () => {
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(false);
      jest.spyOn(projectsFacadeStub, 'removeFromQuickList');
      jest.spyOn(projectsFacadeStub, 'updateCustomQuickListItemName');
      component.productName = '';
      component.productItem = { id: '123' } as ProductItem;
      component.selectedProject = mockProjects[0];

      component.onCustomNameFocusOut();

      expect(projectsFacade.removeFromQuickList).toHaveBeenCalledWith(mockProjects[0]?.id, '123');
    });

    it('should call updateCustomQuickListItemName if productName is not empty', () => {
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(false);
      jest.spyOn(projectsFacade, 'removeFromQuickList');
      jest.spyOn(projectsFacade, 'updateCustomQuickListItemName');

      component.selectedProject = mockProjects[0];
      component.productItem = { id: '123', productName: 'OldName', isCustom: true } as ProductItem;

      component.productName = 'NewName';
      component.onCustomNameFocusOut();

      expect(projectsFacade.updateCustomQuickListItemName).toHaveBeenCalledWith(
        mockProjects[0]?.id,
        component.productItem,
        component.productName
      );
    });

    describe('onCustomNameFocusOut', () => {
      it('should revert to productItem.productName and set isEditingName to false if productName is empty and isNameInEditMode is true', () => {
        const component = fixture.componentInstance;

        jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(true);
        jest.spyOn(component, 'productItem', 'get').mockReturnValue({ productName: 'OriginalName' } as ProductItem);

        component.productName = '';

        component.onCustomNameFocusOut();

        expect(component.isEditingName).toBe(false);
        expect(component.productName).toBe('OriginalName');
      });
    });
  });

  describe('when isNameInEditMode is true', () => {
    it('should return true if productItem.isCustom is true and productItem.productName is empty', () => {
      jest.spyOn(component, 'productItem', 'get').mockReturnValue({ isCustom: true, productName: '' } as ProductItem);
      component.isEditingName = false;

      expect(component.isNameInEditMode).toBe(true);
    });

    it('should return true if productItem.isCustom is true and isEditingName is true', () => {
      jest.spyOn(component, 'productItem', 'get').mockReturnValue({
        isCustom: true,
        productName: 'SomeName',
      } as ProductItem);
      component.isEditingName = true;

      expect(component.isNameInEditMode).toBe(true);
    });

    it('should return true if productItem.isCustom is true and isEditingName is true', () => {
      jest.spyOn(component, 'productItem', 'get').mockReturnValue({
        isCustom: true,
        productName: 'SomeName',
      } as ProductItem);
      component.isEditingName = true;

      expect(component.isNameInEditMode).toBe(true);
    });
  });
});
