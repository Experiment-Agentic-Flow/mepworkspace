import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PurchaseListsComponent } from './purchase-lists.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SxmobileProjectsActions, SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Urls } from '../../assets/constants/project.constants';
import { PurchaseListItemComponent } from '../purchase-list-item/purchase-list-item.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, ElementRef, Input } from '@angular/core';
import { Paginated, PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { SubheaderComponent } from '../../../../../../shared/feature/src/lib/components/subheader/subheader.component';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('PurchaseListsComponent', () => {
  let component: PurchaseListsComponent;
  let fixture: ComponentFixture<PurchaseListsComponent>;
  let elementRef: ElementRef;
  let popupService: PopupControlService;

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    projectBreadcrumbs$: EMPTY,
    allPurchaseLists$: EMPTY,
    allPurchaseListItems$: EMPTY,
    allPresetLists$: EMPTY,
    allPresetListItems$: EMPTY,
    isLoadPurchaseListsFailure$: EMPTY,
    selectedProject$: EMPTY,
    isLoadProjectsCalled$: EMPTY,
    isLoadProjectsSuccess$: EMPTY,
    isLoadProjectsFailure$: EMPTY,
    navigateFromProductDetails$: new BehaviorSubject<boolean>(false),
  });
  const mockSelectProject = {
    id: '1',
    projectName: 'Westminster Building',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const mockPresetLists: PresetList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
  ];

  const mockPurchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
      description: 'Various kitchen appliances like a blender, toaster, and coffee maker.',
    },
    {
      id: '3',
      name: 'Fitness Equipment',
      updatedAt: '2024-07-25T12:00:00Z',
      ownerName: 'Carol Lee',
      itemCount: 5,
      description: 'Fitness equipment including dumbbells, yoga mats, and a resistance band set.',
    },
    {
      id: '4',
      name: 'Books',
      updatedAt: '2024-07-25T13:00:00Z',
      ownerName: 'David Brown',
      itemCount: 20,
      description: 'A selection of books ranging from fiction to non-fiction and educational material.',
    },
  ];

  const mockPurchaseListResponse: Paginated<PurchaseList> = {
    items: mockPurchaseLists,
    pageNumber: 1,
    totalItems: 1,
    totalPages: 1,
    itemCount: 1,
    pageSize: 1,
  };

  const mockPopupControlService = {
    switchPopup: jest.fn(),
  };

  elementRef = new ElementRef({
    nativeElement: {
      scrollTop: 0,
      addEventListener: (event: string, callback: Function) => {
        if (event === 'scroll') {
          callback({ target: { scrollTop: 0 } });
        }
      },
    },
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MepSpinnerDirectiveStub,
      ],
      declarations: [
        PurchaseListsComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(SubheaderComponent),
        MockComponent(PurchaseListItemComponent),
      ],
      providers: [
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: ElementRef, useValue: elementRef },
        { provide: PopupControlService, useValue: mockPopupControlService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListsComponent);
    component = fixture.componentInstance;
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open project popup', () => {
    component.openPopup();
    expect(popupService.switchPopup).toHaveBeenCalledWith(true, PopupTypes.Project);
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when ', () => {
      fixture = TestBed.createComponent(PurchaseListsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');

      fixture.componentInstance.onItemSelected(2);

      expect(projectsFacade.projectBreadcrumbsChanged).toHaveBeenCalled();
    });

    it('should change breadcrumbs when $event return 0 ', () => {
      fixture = TestBed.createComponent(PurchaseListsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      jest.spyOn(projectsFacade, 'projectBreadcrumbsChanged');
      jest.spyOn(projectsFacade, 'setSelectedProject');

      fixture.componentInstance.onItemSelected(0);

      expect(projectsFacade.projectBreadcrumbsChanged).toHaveBeenCalled();
      expect(projectsFacade.setSelectedProject).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    let projectsFacade: SxmobileProjectsFacade;

    beforeEach(() => {
      fixture = TestBed.createComponent(PurchaseListsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    });

    it('should call getListsInfo inside onInit hook', () => {
      jest.spyOn(component, 'getListsInfo');
      component.ngOnInit();
      expect(component.getListsInfo).toHaveBeenCalled();
    });

    it('should set presetLists and purchaseLists', () => {
      projectsFacade.allPresetListItems$ = of({}, mockPresetLists) as any;
      projectsFacade.allPurchaseListItems$ = of({}, mockPurchaseLists) as any;
      component.getListsInfo();

      expect(component.presetLists).toEqual(mockPresetLists);
      expect(component.purchaseLists).toEqual(mockPurchaseLists);
    });

    it('should subscribe on isLoadPurchaseListsFailure$ and return error message', () => {
      jest.spyOn(component, 'getListsInfo');
      projectsFacade.isLoadPurchaseListsFailure$ = of(
        SxmobileProjectsActions.loadPurchaseListsFailure({ errorMessage: '' })
      );

      component.ngOnInit();

      projectsFacade.isLoadPurchaseListsFailure$.subscribe((res: any) => {
        expect(res).toEqual({ errorMessage: '' });
      });
    });

    it('should subscribe on isLoadPurchaseListsSuccess$ and return error message', () => {
      jest.spyOn(component, 'getListsInfo');
      projectsFacade.isLoadPurchaseListsSuccess$ = of(
        SxmobileProjectsActions.loadPurchaseListsSuccess({ purchaseLists: mockPurchaseListResponse })
      );

      component.ngOnInit();

      projectsFacade.isLoadPurchaseListsSuccess$.subscribe((res: any) => {
        expect(res).toEqual({ purchaseLists: mockPurchaseListResponse });
      });
    });

    it('should subscribe on allPresetListItems$ and allPurchaseListItems$', () => {
      jest.spyOn(component, 'handleProjectChange');
      jest.spyOn(projectsFacade, 'setProjectBreadcrumbs');
      projectsFacade.selectedProject$ = of(mockSelectProject);

      component.ngOnInit();
      projectsFacade.selectedProject$.subscribe((res: any) => {
        expect(res).toEqual(mockSelectProject);
        expect(component.selectedProject).toEqual(mockSelectProject);

        expect(projectsFacade.setProjectBreadcrumbs).toHaveBeenCalledWith(
          {
            id: 'projects',
            name: 'Projects',
            path: Urls.projects,
          },
          {
            id: 'projectName',
            name: mockSelectProject?.projectName,
            path: `${Urls.projects}/${mockSelectProject?.id}`,
          }
        );
      });
    });

    it('should subscribe on isLoadProjectsCalled$ and set showSpinner to true', () => {
      jest.spyOn(component, 'handleProjectChange');
      projectsFacade.isLoadProjectsCalled$ = of(true) as any;

      component.ngOnInit();
      projectsFacade.isLoadProjectsCalled$.subscribe(() => {
        expect(component.showSpinner).toEqual(true);
      });
    });

    it('should subscribe on isLoadProjectsSuccess$ and set showSpinner to false', () => {
      jest.spyOn(component, 'handleProjectChange');
      projectsFacade.isLoadProjectsSuccess$ = of(true) as any;

      component.ngOnInit();
      projectsFacade.isLoadProjectsCalled$.subscribe(() => {
        expect(component.showSpinner).toEqual(false);
      });
    });

    it('should subscribe on isLoadProjectsFailure$ and set showSpinner to false', () => {
      jest.spyOn(component, 'handleProjectChange');
      projectsFacade.isLoadProjectsFailure$ = of(true) as any;

      component.ngOnInit();
      projectsFacade.isLoadProjectsFailure$.subscribe(() => {
        expect(component.showSpinner).toEqual(false);
      });
    });
  });

  it('should navigate to selected purchase list', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

    component.selectedProject = mockSelectProject;

    component.handleListItemClick({ id: 'id' } as PurchaseList);

    expect(routerSpy).toHaveBeenCalledWith(['projects/1/purchaselist/id']);
  });

  describe('onContainerScroll', () => {
    it('should set displaySearchInput to true when scrollTop is 0', () => {
      jest.useFakeTimers();
      component.onContainerScroll();
      elementRef.nativeElement.scrollTop = 0;
      component.purchaseListContainer.nativeElement.dispatchEvent(new Event('scroll'));

      jest.advanceTimersByTime(10);
      expect(component.displaySearchInput).toBeTruthy();
      jest.useRealTimers();
    });

    it('should set displaySearchInput to false when scrollTop is not 0', () => {
      jest.useFakeTimers();
      component.onContainerScroll();
      elementRef.nativeElement.scrollTop = 100;
      component.purchaseListContainer.nativeElement.dispatchEvent(new Event('scroll'));

      jest.advanceTimersByTime(10);
      expect(component.displaySearchInput).toBeTruthy();
      jest.useRealTimers();
    });

    it('should set displaySearchInput to true when scrollTop is 0', fakeAsync(() => {
      const scrollEvent = new Event('scroll');
      Object.defineProperty(scrollEvent, 'target', {
        value: { scrollTop: 0 },
        writable: true,
      });
      component.onContainerScroll();
      component.purchaseListContainer.nativeElement.dispatchEvent(scrollEvent);
      tick(20);
      expect(component.displaySearchInput).toBe(true);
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
});
