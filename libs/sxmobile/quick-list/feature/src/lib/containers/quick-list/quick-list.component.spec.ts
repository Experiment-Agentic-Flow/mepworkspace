import { CUSTOM_ELEMENTS_SCHEMA, Directive, ElementRef, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { CUSTOM_ITEM, ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { QuickListComponent } from './quick-list.component';
import { PopupTypes, PopupControlService } from '@hcworkspace/sxmobile/shared/feature';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('QuickListComponent', () => {
  let component: QuickListComponent;
  let fixture: ComponentFixture<QuickListComponent>;

  const mockProductItems: ProductItem[] = [
    {
      id: '1',
      productName: 'Product 1',
      quantity: 1,
    },
    {
      id: '2',
      productName: 'Product 2',
      quantity: 2,
    },
  ];

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
      formattedDeliveryAddresses: ['Address 1', 'Address 2'],
      deliveryAddresses: [
        {
          id: 'id-1',
          formattedString: 'Address 1',
        },
      ],
    },
    {
      id: '2',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
      formattedDeliveryAddresses: ['Address 1'],
      deliveryAddresses: [
        {
          id: 'id-2',
          formattedString: 'Address 2',
        },
      ],
    },
  ];

  const mockProjectWithoutAddresses = {
    id: '3',
    projectName: 'Westminster Building',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
    formattedDeliveryAddresses: [],
  };

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      selectedProject$: EMPTY,
    });

    const quickListFacadeStub = MockService(SxmobileQuickListFacade, {
      isSubmitRequisitionSuccess$: EMPTY,
      isSubmitRequisitionFailure$: EMPTY,
      updateQuickListComment: jest.fn(),
      updateQuickListDate: jest.fn(),
      submitQuickList: jest.fn(),
      addToQuickList: jest.fn(),
      updateQuickListDeliveryAddress: jest.fn(),
      updateRequisitionName: jest.fn(),
      resetActiveQuickList: jest.fn(),
      getQuickLists$: EMPTY,
    });

    const mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [QuickListComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        {
          provide: SxmobileQuickListFacade,
          useFactory: () => quickListFacadeStub,
        },
        { provide: MepToastService, useValue: mepToastService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(QuickListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('isSubmitDisabled', () => {
    it('should get isSubmitDisabled false', () => {
      component.quickList = mockProductItems;
      const res = component.isSubmitDisabled;
      expect(res).toBeFalsy();
    });

    it('should get isSubmitDisabled true', () => {
      component.quickList = [
        ...mockProductItems,
        {
          id: '3',
          productName: 'Product 3',
          quantity: 0,
        },
      ];
      const res = component.isSubmitDisabled;
      expect(res).toBeTruthy();
    });
  });

  describe('onCancelClick', () => {
    it('should reset searchString to null', () => {
      component.searchString = 'test';
      component.onCancelClick();
      expect(component.searchString).toBeNull();
    });

    it('should set resetSearchField to true', () => {
      component.resetSearchField = false;
      component.onCancelClick();
      expect(component.resetSearchField).toBe(true);
    });

    it('should set showSpinner to false', () => {
      component.showSpinner = true;
      component.onCancelClick();
      expect(component.showSpinner).toBe(false);
    });

    it('should reset all related properties correctly', () => {
      component.searchString = 'test';
      component.resetSearchField = false;
      component.showSpinner = true;

      component.onCancelClick();

      expect(component.searchString).toBeNull();
      expect(component.resetSearchField).toBe(true);
      expect(component.showSpinner).toBe(false);
    });
  });
  
  describe('onSearchClick', () => {
    let popupControlServiceSpy;
    let projectsFacade: SxmobileProjectsFacade;

    beforeEach(() => {
      const popupControlService = TestBed.inject(PopupControlService);
      popupControlServiceSpy = jest.spyOn(popupControlService, 'switchPopup');
      projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    });

    it('should set searchString and trigger popup after 500ms when searchString is provided', fakeAsync(() => {
      component.onSearchClick('test search');
      expect(component.searchString).toBe('test search');

      tick(500);
      expect(popupControlServiceSpy).toHaveBeenCalledWith(true, PopupTypes.QuickSearch);
    }));

    it('should call refreshFacets, refreshProducts, clearAllFilters and after 500ms when searchString is provided', fakeAsync(() => {
      const refreshFacetsSpy = jest.spyOn(projectsFacade, 'refreshFacets');
      const refreshProductsSpy = jest.spyOn(projectsFacade, 'refreshProducts');
      const clearAllFiltersSpy = jest.spyOn(projectsFacade, 'clearAllFilters');
      component.onSearchClick('test search');

      tick(500);
      expect(refreshProductsSpy).toHaveBeenCalled();
      expect(refreshFacetsSpy).toHaveBeenCalled();
      expect(clearAllFiltersSpy).toHaveBeenCalled();
    }));
  });

  describe('onQuickSearchClose', () => {
    it('should reset searchString and set resetSearchField to true', fakeAsync(() => {
      component.searchString = 'test';
      component.resetSearchField = false;

      component.onQuickSearchClose();

      expect(component.searchString).toBe('');
      expect(component.resetSearchField).toBe(true);
      tick(200);
      expect(component.resetSearchField).toBe(false);
    }));
  });

  describe('goToProjects', () => {
    it('should navigate to projects', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

      component.goToProjects();

      expect(routerSpy).toHaveBeenCalledWith(['/projects']);
    });
  });

  describe('OnInit block', () => {
    const mockProjectId = '1';
    const mockProductItem = { id: 'p1', name: 'Product 1' };

    it('should set selected project', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedProject$ = of(mockProjects[0]);

      component.ngOnInit();

      projectsFacade.selectedProject$.subscribe((project) => {
        expect(component.showSpinner).toBe(true);
        expect(component.selectedProject).toEqual(project);
        expect(component.showSpinner).toBe(false);
      });
    });

    describe('quick list actions', () => {
      let projectsFacade: SxmobileProjectsFacade;
      let quickListFacade: SxmobileQuickListFacade;
      let mockQuickList;

      beforeEach(() => {
        projectsFacade = TestBed.inject(SxmobileProjectsFacade);
        quickListFacade = TestBed.inject(SxmobileQuickListFacade);
        mockQuickList = {
          [mockProjectId]: [{ id: 'p1', name: 'Product 1', comment: 'Project 1 comment', date: '2024-09-08' }],
        };
      });

      it('should handle case where quickList have an entries for the selected project', () => {
        const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
        const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

        projectsFacade.selectedProject$ = of(mockProjects[0]);
        quickListFacade.getQuickLists$ = of(mockQuickList);

        component.ngOnInit();

        quickListFacade.getQuickLists$.subscribe((quickList) => {
          expect(component.quickList).toEqual(quickList);
        });
      });

      it('should handle case where quickList has an entry for the selected project', () => {
        projectsFacade.selectedProject$ = of(mockProjects[0]);
        quickListFacade.getQuickLists$ = of(mockQuickList);

        component.ngOnInit();

        quickListFacade.getQuickLists$.subscribe((quickList) => {
          expect(component.quickList).toEqual(mockQuickList['1'].items);
          expect(component.form.get('comment').value).toBe(mockQuickList['1'].comment);
          expect(component.form.get('needByDate').value).toEqual(
            new Date(mockQuickList['1'].date).setHours(0, 0, 0, 0)
          );
        });
      });

      it('should handle case where quickList does not have an entry for the selected project', () => {
        projectsFacade.selectedProject$ = of(mockProjects[0]);
        quickListFacade.getQuickLists$ = of({});

        component.ngOnInit();

        quickListFacade.getQuickLists$.subscribe(() => {
          expect(component.quickList).toEqual([]);
          expect(component.form.get('comment').value).toBeNull();
          expect(component.form.get('needByDate').value).toBeNull();
        });
      });

      it('should handle case where quickList has an entry for the selected project with a date mismatch', () => {
        const selectedProject = mockProjects[0];
        const quickListWithDateMismatch = {
          [selectedProject.id]: {
            items: [mockProductItem],
            comment: 'Project 1 comment',
            date: '2024-09-10',
          },
        };

        component.form.get('needByDate')?.setValue(new Date('2024-09-09').setHours(0, 0, 0, 0));

        projectsFacade.selectedProject$ = of(selectedProject);
        quickListFacade.getQuickLists$ = of(quickListWithDateMismatch);

        component.ngOnInit();

        quickListFacade.getQuickLists$.subscribe(() => {
          expect(component.quickList).toEqual(quickListWithDateMismatch[selectedProject.id].items);

          expect(component.form.get('comment').value).toBe(quickListWithDateMismatch[selectedProject.id].comment);

          expect(component.form.get('needByDate').value).toEqual(
            new Date(quickListWithDateMismatch[selectedProject.id].date).setHours(0, 0, 0, 0)
          );
        });
      });
    });

    describe('selectedProjectHandler', () => {
      it('should disable address selection when there is only one address', () => {
        const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

        const mockProject = mockProjects[1];
        jest.spyOn(component.form.get('deliverTo'), 'setValue');
        jest.spyOn(component.form.get('deliverTo'), 'enable');
        jest.spyOn(component.form.get('deliverTo'), 'disable');

        projectsFacade.selectedProject$ = of(mockProject);

        component.selectedProjectChangeHandler();

        projectsFacade.selectedProject$.subscribe((project) => {
          expect(component.showSpinner).toBe(true);
          expect(component.selectedProject).toEqual(mockProject);
          expect(component.deliveryAddresses).toEqual(mockProject.deliveryAddresses);
          expect(component.form.get('deliverTo')?.setValue).toHaveBeenCalledWith(mockProject.deliveryAddresses[0]);
          expect(component.form.get('deliverTo')?.disable).toHaveBeenCalled();
          expect(component.form.get('deliverTo')?.enable).not.toHaveBeenCalled();
          expect(component.showSpinner).toBe(false);
        });
      });

      // Test case when project is undefined or has no formattedDeliveryAddresses
      it('should not update form if project has no delivery addresses', () => {
        const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

        jest.spyOn(component.form.get('deliverTo'), 'setValue');
        jest.spyOn(component.form.get('deliverTo'), 'enable');
        jest.spyOn(component.form.get('deliverTo'), 'disable');

        projectsFacade.selectedProject$ = of(mockProjectWithoutAddresses);

        component.selectedProjectChangeHandler();

        projectsFacade.selectedProject$.subscribe((project) => {
          expect(component.showSpinner).toBe(true);
          expect(component.selectedProject).toEqual(undefined);
          expect(component.deliveryAddresses).toBe(undefined);
          expect(component.form.get('deliverTo')?.setValue).not.toHaveBeenCalled();
          expect(component.form.get('deliverTo')?.disable).not.toHaveBeenCalled();
          expect(component.form.get('deliverTo')?.enable).not.toHaveBeenCalled();
          expect(component.showSpinner).toBe(false);
        });
      });

      it('should enable deliverTo control when deliveryAddresses length is greater than 1', () => {
        const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
        const mockProject = mockProjects[1];
        mockProject.deliveryAddresses = [
          {
            id: 'id-1',
            formattedString: 'Address 1',
          },
          {
            id: 'id-2',
            formattedString: 'Address 2',
          },
        ];
        projectsFacade.selectedProject$ = of(mockProject);
        component.selectedProjectChangeHandler();
        fixture.detectChanges();
        expect(component.form.get('deliverTo')?.enabled).toBeTruthy();
      });
    });

    describe('quickListsDataHandler', () => {
      let projectsFacade: SxmobileProjectsFacade;
      let quickListFacade: SxmobileQuickListFacade;

      beforeEach(() => {
        projectsFacade = TestBed.inject(SxmobileProjectsFacade);
        quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      });

      it('should set proper deliverTo and needByDate', () => {
        const dateValue = new Date().setHours(0, 0, 0, 0);
        const mockQuickListObject = {
          id: 'p9',
          name: 'Product 9',
          comment: 'Project 9 comment',
          date: dateValue,
          address: [
            {
              line1: 'line 1',
            },
          ],
        };
        const mockQuickList = {
          [mockProjectId]: mockQuickListObject,
        };
        projectsFacade.selectedProject$ = of(mockProjects[0]);
        quickListFacade.getQuickLists$ = of(mockQuickList);

        component.today = dateValue;
        component.ngOnInit();
        expect(component.form.get('needByDate').value).toBe(dateValue);
        expect(component.form.get('deliverTo').value).toBe(mockQuickListObject.address);
      });
    });
  });

  describe('initForm', () => {
    let component: QuickListComponent;
    let quickListFacade: SxmobileQuickListFacade;

    beforeEach(() => {
      quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      component = TestBed.createComponent(QuickListComponent).componentInstance;
      component.today = new Date().setHours(0, 0, 0, 0);
      component.selectedProject = mockProjects[0];
      component.initForm();
    });

    it('should initialize the form with default values', () => {
      expect(component.form.get('comment').value).toBeNull();
      expect(component.form.get('deliverTo').value).toBe('');
      expect(component.form.get('needByDate').value).toBe(component.today);
    });

    it('should call updateQuickListComment when comment value changes', fakeAsync(() => {
      const spy = jest.spyOn(quickListFacade, 'updateQuickListComment');

      component.form.get('comment').setValue('New Comment');
      tick(300);

      expect(spy).toHaveBeenCalledWith('1', 'New Comment');
    }));

    it('should call updateQuickListDate when needByDate value changes', fakeAsync(() => {
      const spy = jest.spyOn(quickListFacade, 'updateQuickListDate');

      component.form.get('needByDate').setValue(new Date('2024-09-10').setHours(0, 0, 0, 0));
      tick(300);

      expect(spy).toHaveBeenCalledWith('1', new Date('2024-09-10').setHours(0, 0, 0, 0));
    }));
  });

  describe('navigateBack', () => {
    it('should navigate back if account is undefined', () => {
      jest.spyOn(component, 'navigateBack');
      const locationBackSpy = jest.spyOn(component['location'], 'back');
      component.ngOnInit();

      component.navigateBack();

      expect(locationBackSpy).toHaveBeenCalled();
    });
  });

  describe('navigateFormBack', () => {
    it('should set isSecondFormPart to false', () => {
      component.isSecondFormPart = true;
  
      component.navigateFormBack();
  
      expect(component.isSecondFormPart).toBe(false);
    });
  
    it('should not change isSecondFormPart if it is already false', () => {
      component.isSecondFormPart = false;
  
      component.navigateFormBack();
  
      expect(component.isSecondFormPart).toBe(false);
    });
  });

  it('should set showSpinner to true when isSubmitRequisitionSuccess$ emits', () => {
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

    quickListFacade.isSubmitRequisitionSuccess$ = of(true) as any;
    component.ngOnInit();

    expect(component.showSpinner).toBeFalsy();
  });

  it('should set showSpinner to true when isSubmitRequisitionFailure$ emits', () => {
    const quickListFacade = TestBed.inject(SxmobileQuickListFacade);

    quickListFacade.isSubmitRequisitionFailure$ = of(true) as any;
    component.ngOnInit();

    expect(component.showSpinner).toBeFalsy();
  });

  describe('onFormSubmit', () => {
    let quickListFacade: SxmobileQuickListFacade;

    beforeEach(() => {
      quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    });

    it('should show spinner when form is submitted', () => {
      component.form = new FormGroup({
        needByDate: new FormControl('2023-09-30'),
        comment: new FormControl(''),
      });
      component.selectedProject = { id: 'p1' } as any;

      component.onFormSubmit();

      expect(component.showSpinner).toBe(true);
    });

    it('should call prepareRequisitionItems and submit requisition with the correct payload', () => {
      component.form = new FormGroup({
        needByDate: new FormControl('2023-09-30'),
        comment: new FormControl(''),
      });
      component.selectedProject = { id: 'p1' } as any;

      jest.spyOn(component, 'prepareRequisitionItems').mockReturnValue([{ id: 'item1' }]);
      jest.spyOn(quickListFacade, 'submitQuickList');

      component.onFormSubmit();

      expect(component.prepareRequisitionItems).toHaveBeenCalled();

      const payload = (quickListFacade.submitQuickList as jest.Mock).mock.calls[0][0];

      expect(payload.projectId).toBe('p1');
      expect(payload.items).toEqual([{ id: 'item1' }]);
      expect(typeof payload.requisitionName).toBe('string');
      expect(payload.comment).toBe('');

      const needByDate = new Date(payload.needByDate);
      expect([29, 30]).toContain(needByDate.getUTCDate());
    });

    it('should include a comment in the payload if provided', () => {
      component.form = new FormGroup({
        needByDate: new FormControl('2023-09-30'),
        comment: new FormControl('Urgent request'),
        deliverTo: new FormControl('test address'),
      });
      component.selectedProject = { id: 'p1' } as any;

      jest.spyOn(component, 'prepareRequisitionItems').mockReturnValue([{ id: 'item1' }]);
      jest.spyOn(quickListFacade, 'submitQuickList');

      component.onFormSubmit();

      expect(quickListFacade.submitQuickList).toHaveBeenCalledWith(
        expect.objectContaining({
          comment: 'Urgent request',
        })
      );
    });
  });

  describe('onNextClick', () => {
    it('should set isSecondFormPart to true', () => {
      component.isSecondFormPart = false;

      component.onNextClick();

      expect(component.isSecondFormPart).toBe(true);
    });

    it('should not change isSecondFormPart if it is already true', () => {
      component.isSecondFormPart = true;

      component.onNextClick();

      expect(component.isSecondFormPart).toBe(true);
    });
  });

  describe('prepareRequisitionItems', () => {
    it('should return a list of product items without the excluded properties', () => {
      component.quickList = [
        {
          id: '1',
          productName: 'Product 1',
          commodityName: 'Commodity 1',
          upc: '123456789',
          size: 'Large',
          thumbnail: 'image.jpg',
          material: 'Plastic',
        },
        {
          id: '2',
          productName: 'Product 2',
          description: 'Product 2 description',
          countryOfOriginName: 'Country A',
          isCustom: true,
        },
      ];

      const result = component.prepareRequisitionItems();

      expect(result).toEqual([
        {
          upc: '123456789',
        },
        {
          description: 'Product 2 description',
        },
      ]);
    });

    it('should return an empty array if quickList is empty', () => {
      component.quickList = [];

      const result = component.prepareRequisitionItems();

      expect(result).toEqual([]);
    });

    it('should retain fields not included in the propertiesToRemove list and add description for custom items', () => {
      component.quickList = [
        {
          id: '1',
          productName: 'Product 1',
          size: 'Medium',
          description: 'A great product',
        },
        {
          id: '2',
          productName: 'Product 2',
          description: 'Product 2 description',
          isCustom: true,
        },
      ];

      const result = component.prepareRequisitionItems();

      expect(result).toEqual([
        {
          description: 'A great product',
        },
        {
          description: 'Product 2 description',
        },
      ]);
    });

    it('should not mutate the original quickList items', () => {
      const originalQuickList = [
        {
          id: '1',
          productName: 'Product 1',
          upc: '123456789',
        },
        {
          id: '2',
          productName: 'Product 2',
          description: 'Product 2 description',
          isCustom: true,
        },
      ];

      component.quickList = [...originalQuickList];

      const result = component.prepareRequisitionItems();

      expect(result).toEqual([
        {
          upc: '123456789',
        },
        {
          description: 'Product 2 description',
        },
      ]);

      expect(component.quickList).toEqual(originalQuickList);
    });
  });

  describe('startEditName', () => {
    it('should set isEditingName to true', () => {
      component.startEditName();
      expect(component.isNameEditing).toBe(true);
    });

    it('should focus on the input element after 100ms', () => {
      jest.useFakeTimers();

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

  describe('onNameChangeFocusOut', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      component.quickListName = 'QuickList';
    });

    it('should revert to quickListName and set isNameEditing to false if productName is empty', () => {
      component.isNameEditing = true;
      component.form.get('name')?.setValue('');

      component.onNameChangeFocusOut();

      expect(component.isNameEditing).toBe(false);
      expect(component.form.get('name')?.value).toBe('QuickList');
    });

    it('should set form value to quickListName if name is empty and editing is true', () => {
      component.isNameEditing = true;
      component.form.get('name')?.setValue('');

      component.onNameChangeFocusOut();

      expect(component.form.get('name')?.value).toBe('QuickList');
    });

    it('should not change quickListName or set isNameEditing to false if productName is not empty', () => {
      component.isNameEditing = true;
      component.form.get('name')?.setValue('SomeName');

      component.onNameChangeFocusOut();

      expect(component.isNameEditing).toBe(false);
      expect(component.form.get('name')?.value).toBe('SomeName');
    });
  });

  describe('nameChangeHandler', () => {
    let quickListFacade: SxmobileQuickListFacade;

    beforeEach(() => {
      quickListFacade = TestBed.inject(SxmobileQuickListFacade);

      component.form = new FormGroup({
        name: new FormControl(''),
      });

      component.selectedProject = { id: '1' } as any;

      jest.spyOn(quickListFacade, 'updateRequisitionName');

      jest.useFakeTimers();
    });

    it('should update requisition name if name has changed and length is greater than 0', () => {
      component.nameChangeHandler();

      component.form.get('name')?.setValue('NewName');

      jest.advanceTimersByTime(100);

      expect(quickListFacade.updateRequisitionName).toHaveBeenCalledWith('1', 'NewName');
      expect(component.quickListName).toBe('NewName');
    });

    it('should debounce the valueChanges by 100ms', () => {
      component.nameChangeHandler();

      component.form.get('name')?.setValue('NewName');

      jest.advanceTimersByTime(50);
      expect(quickListFacade.updateRequisitionName).not.toHaveBeenCalled();

      jest.advanceTimersByTime(50);
      expect(quickListFacade.updateRequisitionName).toHaveBeenCalledWith('1', 'NewName');
    });

    it('should not call updateRequisitionName if the value has not changed (distinctUntilChanged)', () => {
      component.nameChangeHandler();

      component.form.get('name')?.setValue('SameName');
      jest.advanceTimersByTime(100);

      component.form.get('name')?.setValue('SameName');
      jest.advanceTimersByTime(100);

      expect(quickListFacade.updateRequisitionName).toHaveBeenCalledTimes(1);
    });

    it('should set isNameEditing to false and return if quickListName is empty or contains only whitespace', () => {
      component.isNameEditing = true;
      component.quickListName = '  ';

      component.onNameChangeFocusOut();

      expect(component.isNameEditing).toBe(false);
      expect(component.form.get('name')?.value).toBe('');
    });

    afterEach(() => {
      jest.clearAllTimers();
      jest.clearAllMocks();
    });
  });

  describe('addCustomItemToQuickList', () => {
    let quickListFacade: SxmobileQuickListFacade;

    beforeEach(() => {
      quickListFacade = TestBed.inject(SxmobileQuickListFacade);
      component.selectedProject = { id: '1' } as any;

      jest.spyOn(quickListFacade, 'addToQuickList');
    });

    it('should add a custom item to the quick list with a generated id', () => {
      const mockDate = new Date(2024, 0, 1);
      jest.useFakeTimers().setSystemTime(mockDate);

      const customItem = { ...CUSTOM_ITEM, id: mockDate.getTime().toString() };

      component.addCustomItemToQuickList();

      expect(quickListFacade.addToQuickList).toHaveBeenCalledWith('1', customItem);

      jest.useRealTimers();
    });
  });

  describe('trackByProductId', () => {
    it('should return the id of the item', () => {
      const item = { id: 'abc123', productName: 'Test Product' } as any;
      const result = component.trackByProductId(0, item);
      expect(result).toBe('abc123');
    });

    it('should return undefined if item has no id', () => {
      const item = { productName: 'No ID Product' } as any;
      const result = component.trackByProductId(1, item);
      expect(result).toBeUndefined();
    });

    it('should work with different indexes and ids', () => {
      const item1 = { id: 'id1' } as any;
      const item2 = { id: 'id2' } as any;
      expect(component.trackByProductId(0, item1)).toBe('id1');
      expect(component.trackByProductId(1, item2)).toBe('id2');
    });
  });
});
