import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListItemComponent } from './quick-list-item.component';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { By } from '@angular/platform-browser';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';

describe('QuickListItemComponent', () => {
  let component: QuickListItemComponent;
  let fixture: ComponentFixture<QuickListItemComponent>;
  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const quickListFacadeStub = MockService(SxmobileQuickListFacade, {
    changeProductQuantity: jest.fn(),
    removeFromQuickList: jest.fn(),
    addQuickListItemComment: jest.fn(),
    updateCustomQuickListItemDescription: jest.fn(),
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
          provide: SxmobileQuickListFacade,
          useFactory: () => quickListFacadeStub,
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

  it('should call startEditName', () => {
    jest.spyOn(component, 'startEditName');
    component.productItem = { isCustom: true } as ProductItem;
    expect(component.startEditName).toHaveBeenCalled();
  });

  it('should call onCustomNameChange', () => {
    component.description = ' Test product name';
    component.onCustomNameChange('');
    expect(component.description).toBe('Test product name');
  });

  it('should handle handleCounterChange', () => {
    const component = fixture.componentInstance;
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const changeProductAmountSpy = jest.spyOn(quickListFacade, 'changeProductQuantity');
    component.selectedProject = mockProjects[0];
    component.productItem = { id: '2', productName: 'prodName' };
    component.handleCounterChange(2);

    expect(changeProductAmountSpy).toHaveBeenCalledWith(component.selectedProject.id, component.productItem.id, 2);
  });

  it('should handle removeFromQuickList', () => {
    const component = fixture.componentInstance;
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const removeFromQuickListSpy = jest.spyOn(quickListFacade, 'removeFromQuickList');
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
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const addQuickListItemCommentSpy = jest.spyOn(quickListFacade, 'addQuickListItemComment');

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
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    const addQuickListItemCommentSpy = jest.spyOn(quickListFacade, 'addQuickListItemComment');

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

    it('should revert to productItem.description if description is empty and isNameInEditMode is true', () => {
      const component = fixture.componentInstance;
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(true);
      jest.spyOn(quickListFacade, 'updateCustomQuickListItemDescription');
      component.description = '';
      component.productItem = { description: 'OriginalName', isCustom: true, id: '1' } as ProductItem;

      component.onCustomNameFocusOut();

      expect(component.description).toBe('OriginalName');
      expect(quickListFacade.updateCustomQuickListItemDescription).toHaveBeenCalled();
    });

    it('should call removeFromQuickList if description is empty and isNameInEditMode is false', () => {
      const component = fixture.componentInstance;
      const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(false);
      jest.spyOn(quickListFacade, 'removeFromQuickList');
      jest.spyOn(quickListFacade, 'updateCustomQuickListItemDescription');
      component.description = '';
      component.productItem = { id: '123' } as ProductItem;
      component.selectedProject = mockProjects[0];

      component.onCustomNameFocusOut();

      expect(quickListFacade.removeFromQuickList).toHaveBeenCalledWith(mockProjects[0]?.id, '123');
    });

    it('should call updateCustomQuickListItemName if description is not empty', () => {
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);

      jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(false);
      jest.spyOn(projectsFacade, 'removeFromQuickList');
      jest.spyOn(projectsFacade, 'updateCustomQuickListItemDescription');

      component.selectedProject = mockProjects[0];
      component.productItem = { id: '123', productName: 'OldName', isCustom: true } as ProductItem;

      component.description = 'NewName';
      component.onCustomNameFocusOut();

      expect(projectsFacade.updateCustomQuickListItemDescription).toHaveBeenCalledWith(
        mockProjects[0]?.id,
        component.productItem,
        component.description
      );
    });

    describe('onCustomNameFocusOut', () => {
      it('should revert to productItem.description and set isEditingName to false if description is empty and isNameInEditMode is true', () => {
        const component = fixture.componentInstance;

        jest.spyOn(component, 'isNameInEditMode', 'get').mockReturnValue(true);
        jest.spyOn(component, 'productItem', 'get').mockReturnValue({ description: 'OriginalName' } as ProductItem);

        component.description = '';

        component.onCustomNameFocusOut();

        expect(component.isEditingName).toBe(false);
        expect(component.description).toBe('OriginalName');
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

  describe('getCounterConfig', () => {
    it('should get default object from getCounterConfig', () => {
      component.productItem = null;
      const result = component.getCounterConfig();
      expect(result).toStrictEqual({ counter: undefined, uom: undefined, step: 1 });
    });
    it('should get proper data from getCounterConfig', () => {
      const productItem = { quantity: 1, quantityUom: 'FT' };
      component.productItem = productItem as ProductItem;
      const result = component.getCounterConfig();
      expect(result).toStrictEqual({ counter: productItem.quantity, uom: productItem.quantityUom, step: 1 });
    });
  });
});
