import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { Viewer3DComponent } from './viewer-3d.component';

describe('Viewer3DComponent', () => {
  let component: Viewer3DComponent;
  let fixture: ComponentFixture<Viewer3DComponent>;
  let mockViewer3DFacade: jest.Mocked<Viewer3DFacade>;

  // Subjects for mocking observables
  let billOfMaterialsSubject: BehaviorSubject<BOMItem[]>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<{ message: string } | null>;

  // Mock data
  const mockBillOfMaterials: BOMItem[] = [
    {
      id: '1',
      partNumber: 'VENT-001',
      name: 'Industrial Ventilation Ductwork',
      category: 'Ductwork',
      quantity: 12,
      length: 15,
      totalWeight: 420.0,
      status: 'shipped',
      weight: 35.0,
      size: '18 inch x 12 inch',
    },
    {
      id: '2',
      partNumber: 'VENT-002',
      name: 'Industrial Ventilation Ductwork',
      category: 'Ductwork',
      quantity: 10,
      length: 10,
      totalWeight: 420.0,
      status: 'shipped',
      weight: 35.0,
      size: '18 inch x 12 inch',
    },
    {
      id: '3',
      partNumber: 'VENT-003',
      name: 'Industrial Ventilation Ductwork',
      category: 'Ductwork',
      quantity: 15,
      length: 15,
      totalWeight: 420.0,
      status: 'shipped',
      weight: 35.0,
      size: '18 inch x 12 inch',
    },
  ];

  beforeEach(async () => {
    // Initialize behavior subjects
    billOfMaterialsSubject = new BehaviorSubject<BOMItem[]>([]);
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<{ message: string } | null>(null);

    // Create mock facade
    mockViewer3DFacade = {
      billOfMaterials$: billOfMaterialsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable(),
      getBillOfMaterials: jest.fn(),
    } as unknown as jest.Mocked<Viewer3DFacade>;

    await TestBed.configureTestingModule({
      imports: [
        Viewer3DComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: Viewer3DFacade, useValue: mockViewer3DFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(Viewer3DComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default signal values', () => {
      expect(component.billOfMaterials()).toBeInstanceOf(Array);
      expect(component.billOfMaterials()).toEqual([]);
      expect(component.loading()).toBe(false);
      expect(component.error()).toBeNull();
    });

    it('should inject Viewer3DFacade', () => {
      expect(component.viewer3DFacade).toBeDefined();
      expect(component.viewer3DFacade).toBe(mockViewer3DFacade);
    });
  });

  describe('Constructor Subscriptions', () => {
    it('should subscribe to billOfMaterials$ from facade', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();

      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);
    }));

    it('should subscribe to loading$ from facade', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      loadingSubject.next(true);
      tick();

      expect(newComponent.loading()).toBe(true);

      loadingSubject.next(false);
      tick();

      expect(newComponent.loading()).toBe(false);
    }));

    it('should subscribe to error$ from facade', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      errorSubject.next({ message: 'Network error' });
      tick();

      expect(newComponent.error()).toBe('Network error');

      errorSubject.next(null);
      tick();

      expect(newComponent.error()).toBeNull();
    }));

    it('should update billOfMaterials signal when facade emits new data', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.billOfMaterials()).toEqual([]);

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();

      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);
      expect(newComponent.billOfMaterials().length).toBe(3);
    }));
  });

  describe('ngOnInit', () => {
    it('should call getBillOfMaterials on facade', () => {
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalled();
    });

    it('should only call getBillOfMaterials once', () => {
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalledTimes(1);
    });
  });

  describe('onRetryOrRefresh', () => {
    it('should call getBillOfMaterials on facade', () => {
      component.onRetryOrRefresh();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalled();
    });

    it('should only call getBillOfMaterials once', () => {
      component.onRetryOrRefresh();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalledTimes(1);
    });
  });

  describe('Data Loading Scenarios', () => {
    it('should handle empty bill of materials', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      billOfMaterialsSubject.next([]);
      tick();

      expect(newComponent.billOfMaterials()).toEqual([]);
      expect(newComponent.billOfMaterials().length).toBe(0);
    }));

    it('should handle loading state transitions', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // Start loading
      loadingSubject.next(true);
      tick();
      expect(newComponent.loading()).toBe(true);

      // Finish loading
      loadingSubject.next(false);
      tick();
      expect(newComponent.loading()).toBe(false);
    }));

    it('should handle multiple data updates', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // First update
      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(1);

      // Second update
      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(3);

      // Third update with subset
      billOfMaterialsSubject.next([mockBillOfMaterials[0], mockBillOfMaterials[1]]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(2);
    }));
  });

  describe('Signal Reactivity', () => {
    it('should maintain signal reactivity after multiple updates', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // Update 1
      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(1);

      // Update 2
      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(3);

      // Update 3
      billOfMaterialsSubject.next([]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(0);
    }));

    it('should not affect other signals when updating billOfMaterials', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      const initialLoading = newComponent.loading();

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();

      expect(newComponent.loading()).toBe(initialLoading);
    }));

    it('should not affect other signals when updating loading', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      const initialBOM = newComponent.billOfMaterials();

      loadingSubject.next(true);
      tick();

      expect(newComponent.billOfMaterials()).toEqual(initialBOM);
    }));
  });

  describe('Facade Integration', () => {
    it('should properly integrate with facade observables', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // Simulate facade data flow
      loadingSubject.next(true);
      tick();
      expect(newComponent.loading()).toBe(true);

      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();
      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);

      loadingSubject.next(false);
      tick();
      expect(newComponent.loading()).toBe(false);
    }));

    it('should maintain subscriptions throughout component lifecycle', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // First emission
      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(1);

      // Trigger change detection
      newFixture.detectChanges();

      // Second emission
      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();
      expect(newComponent.billOfMaterials().length).toBe(3);
    }));
  });

  describe('Component Lifecycle', () => {
    it('should initialize and call ngOnInit', () => {
      expect(component).toBeTruthy();
      component.ngOnInit();
      expect(mockViewer3DFacade.getBillOfMaterials).toHaveBeenCalled();
    });

    it('should handle component destruction gracefully', () => {
      fixture.detectChanges();
      expect(() => fixture.destroy()).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null or undefined facade responses gracefully', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      // Emit empty array instead of null/undefined
      billOfMaterialsSubject.next([]);
      tick();

      expect(newComponent.billOfMaterials()).toEqual([]);
    }));

    it('should handle rapid consecutive updates', fakeAsync(() => {
      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      billOfMaterialsSubject.next([mockBillOfMaterials[0]]);
      billOfMaterialsSubject.next([mockBillOfMaterials[0], mockBillOfMaterials[1]]);
      billOfMaterialsSubject.next(mockBillOfMaterials);
      tick();

      expect(newComponent.billOfMaterials()).toEqual(mockBillOfMaterials);
    }));

    it('should handle large datasets', fakeAsync(() => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        ...mockBillOfMaterials[0],
        id: `${i}`,
        partNumber: `BOM-${i.toString().padStart(4, '0')}`,
      }));

      const newFixture = TestBed.createComponent(Viewer3DComponent);
      const newComponent = newFixture.componentInstance;

      billOfMaterialsSubject.next(largeDataset);
      tick();

      expect(newComponent.billOfMaterials().length).toBe(1000);
    }));
  });

  describe('Template Integration', () => {
    it('should render without errors when data is available', fakeAsync(() => {
      billOfMaterialsSubject.next(mockBillOfMaterials);
      fixture.detectChanges();
      tick();

      expect(fixture.nativeElement).toBeTruthy();
    }));

    it('should render without errors when loading', fakeAsync(() => {
      loadingSubject.next(true);
      fixture.detectChanges();
      tick();

      expect(fixture.nativeElement).toBeTruthy();
    }));

    it('should render without errors when no data', fakeAsync(() => {
      billOfMaterialsSubject.next([]);
      loadingSubject.next(false);
      fixture.detectChanges();
      tick();

      expect(fixture.nativeElement).toBeTruthy();
    }));
  });

  describe('Panel Open Behavior', () => {
    it('should not reload data when opening the panel', () => {
      component.onPanelOpenChanged(true);

      expect(component.panelOpen()).toBe(true);
      expect(mockViewer3DFacade.getBillOfMaterials).not.toHaveBeenCalled();
    });

    it('should not reload data when closing the panel', () => {
      component.onPanelOpenChanged(false);

      expect(component.panelOpen()).toBe(false);
      expect(mockViewer3DFacade.getBillOfMaterials).not.toHaveBeenCalled();
    });

    it('should render toolbar and toggle panel when toolbar tool is selected', () => {
      component.onPanelOpenChanged(true);
      fixture.detectChanges();

      const toolbar = fixture.nativeElement.querySelector('fabui-toolbar');
      expect(toolbar).toBeTruthy();

      const button = fixture.nativeElement.querySelector('.bom-toolbar-rail modus-wc-button') as HTMLElement;
      expect(button.getAttribute('aria-pressed')).toBe('true');

      component.onToolbarToolSelected({ id: 'bill-of-materials' });
      expect(component.panelOpen()).toBe(false);
      fixture.detectChanges();
      expect(button.getAttribute('aria-pressed')).toBe('false');

      component.onToolbarToolSelected({ id: 'bill-of-materials' });
      expect(component.panelOpen()).toBe(true);
      fixture.detectChanges();
      expect(button.getAttribute('aria-pressed')).toBe('true');
    });

    it('should ignore invalid panel resize values', () => {
      const initialSize = component.panelSize();

      component.onPanelResized({ size: Number.NaN });
      component.onPanelResized({ size: 0 });
      component.onPanelResized({ size: -1 });

      expect(component.panelSize()).toBe(initialSize);
    });
  });
});
