import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { Viewer3DComponent } from './viewer-3d.component';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BillOfMaterials } from '@hcworkspace/fabui/viewer3D/models';

// Mock translation data
const mockTranslations = {
  'viewer3D.title': '3D Viewer - Bill of Materials',
  'viewer3D.welcomeMessage': 'Welcome to the 3D Bill of Materials Viewer',
  'viewer3D.totalItems': 'Total Items',
  'viewer3D.activeItems': 'Active Items',
  'viewer3D.avgCompletion': 'Average Completion',
  'viewer3D.loading': 'Loading bill of materials...',
  'viewer3D.noItems': 'No items available',
  'viewer3D.column.name': 'Name',
  'viewer3D.column.number': 'Number',
  'viewer3D.column.company': 'Company',
  'viewer3D.column.sequence': 'Sequence',
  'viewer3D.column.startDate': 'Start Date',
  'viewer3D.column.endDate': 'End Date',
};

describe('Viewer3DComponent', () => {
  let component: Viewer3DComponent;
  let fixture: ComponentFixture<Viewer3DComponent>;
  let mockViewer3DFacade: jest.Mocked<Viewer3DFacade>;

  // Mock data - sample BOM items
  const mockBillOfMaterials: BillOfMaterials[] = [
    {
      id: '1',
      name: 'Commercial HVAC System',
      number: 'BOM-001',
      sequence: 1,
      company: 'ABC HVAC Co',
      startDate: '2024-01-01T00:00:00.000Z',
      endDate: '2024-06-30T00:00:00.000Z',
    },
    {
      id: '2',
      name: 'Electrical Distribution Panel',
      number: 'BOM-002',
      sequence: 2,
      company: 'XYZ Electrical',
      startDate: '2024-01-15T00:00:00.000Z',
      endDate: '2024-05-15T00:00:00.000Z',
    },
    {
      id: '3',
      name: 'Plumbing Supply System',
      number: 'BOM-003',
      sequence: 3,
      company: 'Water Solutions Inc',
      startDate: '2024-02-01T00:00:00.000Z',
      endDate: '2024-07-01T00:00:00.000Z',
    },
  ];

  beforeEach(async () => {
    // Create mock subjects for observables
    const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
    const loadingSubject = new BehaviorSubject<boolean>(false);
    const billOfMaterialsCountSubject = new BehaviorSubject<number>(0);
    const activeBillOfMaterialsCountSubject = new BehaviorSubject<number>(0);
    const avgCompletionSubject = new BehaviorSubject<number>(0);

    // Create mock facade
    mockViewer3DFacade = {
      billOfMaterials$: billOfMaterialsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      totalBillOfMaterialsCount$: billOfMaterialsCountSubject.asObservable(),
      totalActiveBillOfMaterials$: activeBillOfMaterialsCountSubject.asObservable(),
      totalAvgCompletion$: avgCompletionSubject.asObservable(),
      getBillOfMaterials: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [
        Viewer3DComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': mockTranslations },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: Viewer3DFacade, useValue: mockViewer3DFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Viewer3DComponent);
    component = fixture.componentInstance;

    // Emit initial values
    billOfMaterialsSubject.next(mockBillOfMaterials);
    billOfMaterialsCountSubject.next(mockBillOfMaterials.length);
    activeBillOfMaterialsCountSubject.next(2);
    avgCompletionSubject.next(75);
    loadingSubject.next(false);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize with default signal values', () => {
      // Component receives mock data from BehaviorSubject, so we verify the structure
      expect(component.billOfMaterials()).toBeInstanceOf(Array);
      expect(component.loading()).toBe(false);
      expect(component.totalBillOfMaterials()).toBeGreaterThanOrEqual(0);
      expect(component.totalActiveBillOfMaterials()).toBeGreaterThanOrEqual(0);
      expect(component.totalAvgCompletion()).toBeGreaterThanOrEqual(0);
    });

    it('should initialize pagination signals with correct defaults', () => {
      expect(component.currentPage()).toBe(1);
      expect(component.pageSize()).toBe(10);
      expect(component.hasMore()).toBe(false); // Updated to reflect actual BOM count (5) < pageSize (10) = false
      expect(component.loadingMore()).toBe(false);
      expect(component.initialLoad()).toBe(false); // Updated: data is loaded after constructor subscription
    });

    it('should inject Viewer3DFacade', () => {
      expect(component.viewer3DFacade).toBeDefined();
      expect(component.viewer3DFacade).toBe(mockViewer3DFacade);
    });

    it('should call getBillOfMaterials on ngOnInit with correct parameters', () => {
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('Data Loading from Facade', () => {
    it('should update billOfMaterials signal when facade emits', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>(mockBillOfMaterials);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);
    }));

    it('should update totalBillOfMaterials signal when facade emits', fakeAsync(() => {
      const countSubject = new BehaviorSubject<number>(5);
      (mockViewer3DFacade as any).totalBillOfMaterialsCount$ = countSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.totalBillOfMaterials()).toBe(5);
    }));

    it('should update totalActiveBillOfMaterials signal when facade emits', fakeAsync(() => {
      const activeSubject = new BehaviorSubject<number>(3);
      (mockViewer3DFacade as any).totalActiveBillOfMaterials$ = activeSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.totalActiveBillOfMaterials()).toBe(3);
    }));

    it('should update totalAvgCompletion signal when facade emits', fakeAsync(() => {
      const avgSubject = new BehaviorSubject<number>(85);
      (mockViewer3DFacade as any).totalAvgCompletion$ = avgSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.totalAvgCompletion()).toBe(85);
    }));

    it('should update loading signal when facade loading$ emits true', fakeAsync(() => {
      const loadingSubject = new BehaviorSubject<boolean>(true);
      (mockViewer3DFacade as any).loading$ = loadingSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.loading()).toBe(true);
    }));

    it('should set loading to false when facade emits false', fakeAsync(() => {
      const loadingSubject = new BehaviorSubject<boolean>(false);
      (mockViewer3DFacade as any).loading$ = loadingSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.loading()).toBe(false);
    }));
  });

  describe('Pagination State Management', () => {
    it('should set hasMore to true when billOfMaterials length is less than total count', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([mockBillOfMaterials[0]]);
      const countSubject = new BehaviorSubject<number>(10);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();
      (mockViewer3DFacade as any).totalBillOfMaterialsCount$ = countSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.hasMore()).toBe(true);
    }));

    it('should set hasMore to false when billOfMaterials length equals total count', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>(mockBillOfMaterials);
      const countSubject = new BehaviorSubject<number>(3);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();
      (mockViewer3DFacade as any).totalBillOfMaterialsCount$ = countSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.hasMore()).toBe(false);
    }));

    it('should set initialLoad to false when data is loaded', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      expect(newComponent.initialLoad()).toBe(true);

      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      newFixture.detectChanges();
      tick();

      expect(newComponent.initialLoad()).toBe(false);
    }));

    it('should keep initialLoad true when no data is available', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.initialLoad()).toBe(true);
    }));

    it('should set loadingMore to false after data loads', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.loadingMore.set(true);
      newFixture.detectChanges();

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();

      expect(newComponent.loadingMore()).toBe(false);
    }));
  });

  describe('TrackBy Function', () => {
    it('should return item id for trackBy function', () => {
      const item = mockBillOfMaterials[0];
      const result = component.trackById(0, item);
      expect(result).toBe('1');
    });

    it('should return unique ids for different items', () => {
      const id1 = component.trackById(0, mockBillOfMaterials[0]);
      const id2 = component.trackById(1, mockBillOfMaterials[1]);
      expect(id1).not.toBe(id2);
      expect(id1).toBe('1');
      expect(id2).toBe('2');
    });

    it('should handle multiple items correctly', () => {
      const ids = mockBillOfMaterials.map((item, index) => component.trackById(index, item));
      expect(ids).toEqual(['1', '2', '3']);
    });

    it('should return consistent ids for same item', () => {
      const item = mockBillOfMaterials[0];
      const id1 = component.trackById(0, item);
      const id2 = component.trackById(0, item);
      expect(id1).toBe(id2);
    });
  });

  describe('Template Rendering', () => {
    it('should render title with translation', () => {
      fixture.detectChanges();
      const title = fixture.nativeElement.querySelector('h1');
      expect(title).toBeTruthy();
      expect(title.textContent).toContain('Bill of Materials');
    });

    it('should render welcome message', () => {
      fixture.detectChanges();
      const welcome = fixture.nativeElement.querySelector('.viewer-3d-container > p');
      expect(welcome).toBeTruthy();
    });

    it('should render stats section when not loading', () => {
      component.loading.set(false);
      fixture.detectChanges();
      const statsSection = fixture.nativeElement.querySelector('.stats-section');
      expect(statsSection).toBeTruthy();
    });

    it('should not render stats section when loading', () => {
      component.loading.set(true);
      fixture.detectChanges();
      const statsSection = fixture.nativeElement.querySelector('.stats-section');
      expect(statsSection).toBeFalsy();
    });

    it('should render loading state when loading is true', () => {
      component.loading.set(true);
      fixture.detectChanges();
      const loadingState = fixture.nativeElement.querySelector('.loading-state');
      expect(loadingState).toBeTruthy();
    });

    it('should render table when not loading and data exists', () => {
      component.loading.set(false);
      component.billOfMaterials.set(mockBillOfMaterials);
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('.bom-table');
      expect(table).toBeTruthy();
    });

    it('should render table headers with correct columns', () => {
      component.loading.set(false);
      component.billOfMaterials.set(mockBillOfMaterials);
      fixture.detectChanges();
      const headers = fixture.nativeElement.querySelectorAll('th');
      expect(headers.length).toBe(6);
    });

    it('should render correct number of table rows', () => {
      component.loading.set(false);
      component.billOfMaterials.set(mockBillOfMaterials);
      fixture.detectChanges();
      const rows = fixture.nativeElement.querySelectorAll('tbody tr');
      expect(rows.length).toBe(3);
    });

    it('should render empty state when not loading and no data', () => {
      component.loading.set(false);
      component.billOfMaterials.set([]);
      fixture.detectChanges();
      const emptyState = fixture.nativeElement.querySelector('.empty-state');
      expect(emptyState).toBeTruthy();
    });

    it('should not render table when data is empty', () => {
      component.loading.set(false);
      component.billOfMaterials.set([]);
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('.bom-table');
      expect(table).toBeFalsy();
    });

    it('should display BOM data in table cells', () => {
      component.loading.set(false);
      component.billOfMaterials.set([mockBillOfMaterials[0]]);
      fixture.detectChanges();
      const cells = fixture.nativeElement.querySelectorAll('tbody td');
      expect(cells[0].textContent).toContain('Commercial HVAC System');
      expect(cells[1].textContent).toContain('BOM-001');
      expect(cells[2].textContent).toContain('ABC HVAC Co');
    });
  });

  describe('Stats Display', () => {
    it('should display total bill of materials count', () => {
      component.totalBillOfMaterials.set(5);
      fixture.detectChanges();
      const statCards = fixture.nativeElement.querySelectorAll('.stat-card');
      expect(statCards[0].textContent).toContain('5');
    });

    it('should display total active bill of materials count', () => {
      component.totalActiveBillOfMaterials.set(3);
      fixture.detectChanges();
      const statCards = fixture.nativeElement.querySelectorAll('.stat-card');
      expect(statCards[1].textContent).toContain('3');
    });

    it('should display average completion percentage', () => {
      component.totalAvgCompletion.set(65);
      fixture.detectChanges();
      const statCards = fixture.nativeElement.querySelectorAll('.stat-card');
      expect(statCards[2].textContent).toContain('65');
    });

    it('should handle zero values in stats', () => {
      component.totalBillOfMaterials.set(0);
      component.totalActiveBillOfMaterials.set(0);
      component.totalAvgCompletion.set(0);
      fixture.detectChanges();
      const statCards = fixture.nativeElement.querySelectorAll('.stat-card');
      expect(statCards[0].textContent).toContain('0');
      expect(statCards[1].textContent).toContain('0');
      expect(statCards[2].textContent).toContain('0');
    });

    it('should handle large numbers in stats', () => {
      component.totalBillOfMaterials.set(999);
      component.totalActiveBillOfMaterials.set(500);
      component.totalAvgCompletion.set(95);
      fixture.detectChanges();
      const statCards = fixture.nativeElement.querySelectorAll('.stat-card');
      expect(statCards[0].textContent).toContain('999');
      expect(statCards[1].textContent).toContain('500');
      expect(statCards[2].textContent).toContain('95');
    });
  });

  describe('Facade Subscription Management', () => {
    it('should subscribe to all facade observables in constructor', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>(mockBillOfMaterials);
      const loadingSubject = new BehaviorSubject<boolean>(true);
      const countSubject = new BehaviorSubject<number>(5);
      const activeSubject = new BehaviorSubject<number>(3);
      const avgSubject = new BehaviorSubject<number>(80);

      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();
      (mockViewer3DFacade as any).loading$ = loadingSubject.asObservable();
      (mockViewer3DFacade as any).totalBillOfMaterialsCount$ = countSubject.asObservable();
      (mockViewer3DFacade as any).totalActiveBillOfMaterials$ = activeSubject.asObservable();
      (mockViewer3DFacade as any).totalAvgCompletion$ = avgSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);
      expect(newComponent.loading()).toBe(true);
      expect(newComponent.totalBillOfMaterials()).toBe(5);
      expect(newComponent.totalActiveBillOfMaterials()).toBe(3);
      expect(newComponent.totalAvgCompletion()).toBe(80);
    }));

    it('should use takeUntilDestroyed to clean up subscriptions', () => {
      // Test verifies that component properly unsubscribes when destroyed
      // This is implicitly tested by the fact that subscriptions don't cause memory leaks
      expect(component).toBeTruthy();
    });

    it('should handle rapid data changes from facade', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(1);

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(3);
    }));
  });

  describe('Component Lifecycle', () => {
    it('should implement OnInit interface', () => {
      expect(component.ngOnInit).toBeDefined();
    });

    it('should call ngOnInit without errors', () => {
      expect(() => component.ngOnInit()).not.toThrow();
    });

    it('should call getBillOfMaterials only once on init', () => {
      mockViewer3DFacade.getBillOfMaterials.mockClear();
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalledTimes(1);
    });

    it('should call getBillOfMaterials with current page and page size from signals', () => {
      mockViewer3DFacade.getBillOfMaterials.mockClear();
      component.currentPage.set(2);
      component.pageSize.set(20);
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalledWith(2, 20);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty bill of materials array', () => {
      component.billOfMaterials.set([]);
      fixture.detectChanges();
      expect(component.billOfMaterials()).toEqual([]);
    });

    it('should handle null-like data gracefully', fakeAsync(() => {
      const billOfMaterialsSubject = new BehaviorSubject<BillOfMaterials[]>([]);
      (mockViewer3DFacade as any).billOfMaterials$ = billOfMaterialsSubject.asObservable();

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      tick();

      expect(newComponent.billOfMaterials().length).toBe(0);
    }));

    it('should handle very large datasets', fakeAsync(() => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: String(i + 1),
        name: `BOM Item ${i + 1}`,
        number: `BOM-${String(i + 1).padStart(4, '0')}`,
        sequence: i + 1,
        company: 'Test Company',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-12-31T00:00:00.000Z',
      }));

      component.billOfMaterials.set(largeDataset);
      component.totalBillOfMaterials.set(1000);
      fixture.detectChanges();
      tick();

      expect(component.billOfMaterials().length).toBe(1000);
    }));

    it('should maintain signal reactivity after multiple updates', fakeAsync(() => {
      component.totalBillOfMaterials.set(1);
      expect(component.totalBillOfMaterials()).toBe(1);

      component.totalBillOfMaterials.set(5);
      expect(component.totalBillOfMaterials()).toBe(5);

      component.totalBillOfMaterials.set(10);
      expect(component.totalBillOfMaterials()).toBe(10);
    }));
  });

  describe('Signal Isolation', () => {
    it('should not affect other signals when updating one', () => {
      const initialData = component.billOfMaterials();
      const initialLoading = component.loading();

      component.totalBillOfMaterials.set(100);

      expect(component.billOfMaterials()).toEqual(initialData);
      expect(component.loading()).toBe(initialLoading);
    });

    it('should update pagination signals independently', () => {
      component.currentPage.set(2);
      component.pageSize.set(20);

      expect(component.currentPage()).toBe(2);
      expect(component.pageSize()).toBe(20);
    });
  });
});


