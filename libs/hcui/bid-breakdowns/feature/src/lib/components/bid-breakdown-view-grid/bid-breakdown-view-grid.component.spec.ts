import { Injectable, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownViewGridComponent } from './bid-breakdown-view-grid.component';
import { BidBreakdownViewGridConfig } from './configuration/bid-breakdown-view-grid-config';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-view-grid.component');

@Injectable()
class MockBidBreakdownViewGridConfig {
  getGridOptions = jest.fn(
    (data: BidBreakdownView[]) =>
      ({
        dataSource: data,
        keyExpr: 'description',
        columns: [],
        stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
        toolbarOptions: {
          visible: true,
          showColumnGrouping: true,
          showColumnPicker: true,
        },
      }) as MEPGridOptions
  );
}

describe('BidBreakdownViewGridComponent', () => {
  let component: BidBreakdownViewGridComponent;
  let fixture: ComponentFixture<BidBreakdownViewGridComponent>;
  let mockGridConfig: MockBidBreakdownViewGridConfig;
  let mockAuthenticateApi: AuthenticateApi;
  let mockRouter: Router;
  let mockTranslocoService: TranslocoService;

  const mockBidBreakdownViewData: BidBreakdownView[] = [
    {
      description: 'Test Item 1',
      total: 1000,
      totalPerQty: 10,
      quantity: 100,
      totalMaterialAndLabor: 800,
      material: 500,
      totalLaborHrs: 10.5,
      totalLabor: 300,
      labor: 250,
      laborHrs: 8.333,
      laborFact: 25,
      laborFactHrs: 0.833,
      indLabor: 25,
      indLaborHrs: 0.833,
      equipment: 50,
      genExp: 50,
      subcontractors: 0,
      quotes: 0,
      adjustments: 0,
      overhead: 75,
      markup: 75,
      materialPerQty: 5,
      totalLaborPerQty: 3,
      totalMaterialAndLaborPerQty: 8,
      equipmentPerQty: 0.5,
      genExpPerQty: 0.5,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0.75,
      markupPerQty: 0.75,
      adjustmentsPerQty: 0,
    },
    {
      description: 'Test Item 2',
      total: 500,
      totalPerQty: 5,
      quantity: 100,
      totalMaterialAndLabor: 400,
      material: 250,
      totalLaborHrs: 5.25,
      totalLabor: 150,
      labor: 125,
      laborHrs: 4.167,
      laborFact: 12.5,
      laborFactHrs: 0.416,
      indLabor: 12.5,
      indLaborHrs: 0.416,
      equipment: 25,
      genExp: 25,
      subcontractors: 0,
      quotes: 0,
      adjustments: 0,
      overhead: 37.5,
      markup: 37.5,
      materialPerQty: 2.5,
      totalLaborPerQty: 1.5,
      totalMaterialAndLaborPerQty: 4,
      equipmentPerQty: 0.25,
      genExpPerQty: 0.25,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0.375,
      markupPerQty: 0.375,
      adjustmentsPerQty: 0,
    },
  ];

  beforeEach(async () => {
    mockAuthenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-123'),
    });

    mockTranslocoService = MockService(TranslocoService);
    spyOnAllFunctions(mockTranslocoService);

    mockRouter = MockService(Router);
    spyOnAllFunctions(mockRouter);

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownViewGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: Router, useValue: mockRouter },
        { provide: TranslocoService, useValue: mockTranslocoService },
      ],
    })
      .overrideComponent(BidBreakdownViewGridComponent, {
        set: {
          providers: [{ provide: BidBreakdownViewGridConfig, useClass: MockBidBreakdownViewGridConfig }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownViewGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(
      BidBreakdownViewGridConfig
    ) as unknown as MockBidBreakdownViewGridConfig;
  });

  afterEach(() => {
    // Clean up spies and mocks
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize grid options with data and user-specific storage', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(mockBidBreakdownViewData);
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-test-user-123');
    });

    [
      {
        description: 'empty data array',
        setupInput: () => fixture.componentRef.setInput('data', []),
        expectedData: [],
      },
      {
        description: 'default empty array if no data provided',
        setupInput: () => {},
        expectedData: [],
      },
    ].forEach(({ description, setupInput, expectedData }) => {
      it(`should handle ${description}`, () => {
        setupInput();
        component.ngOnInit();

        expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(expectedData);
        expect(component.gridOptions).toBeDefined();
      });
    });

    it('should update grid options when data input changes', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      const firstCallArgs = mockGridConfig.getGridOptions.mock.calls[0][0];
      expect(firstCallArgs).toBe(mockBidBreakdownViewData);

      const newData: BidBreakdownView[] = [
        {
          description: 'Test Item 3',
          total: 1500,
          totalPerQty: 15,
          quantity: 100,
          totalMaterialAndLabor: 1200,
          material: 750,
          totalLaborHrs: 15,
          totalLabor: 450,
          labor: 375,
          laborHrs: 12.5,
          laborFact: 37.5,
          laborFactHrs: 1.25,
          indLabor: 37.5,
          indLaborHrs: 1.25,
          equipment: 75,
          genExp: 75,
          subcontractors: 0,
          quotes: 0,
          adjustments: 0,
          overhead: 112.5,
          markup: 112.5,
          materialPerQty: 7.5,
          totalLaborPerQty: 4.5,
          totalMaterialAndLaborPerQty: 12,
          equipmentPerQty: 0.75,
          genExpPerQty: 0.75,
          subcontractorsPerQty: 0,
          quotesPerQty: 0,
          overheadPerQty: 1.125,
          markupPerQty: 1.125,
          adjustmentsPerQty: 0,
        },
      ];

      fixture.componentRef.setInput('data', newData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(newData);
    });
  });

  describe('grid options', () => {
    it('should configure all grid options correctly', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownViewData);
      expect(component.gridOptions.stateStoring.enabled).toBe(true);
      expect(component.gridOptions.stateStoring.type).toBe('localStorage');
      expect(component.gridOptions.keyExpr).toBe('description');
      expect(component.gridOptions.toolbarOptions).toBeDefined();
      expect(component.gridOptions.toolbarOptions.visible).toBe(true);
      expect(component.gridOptions.toolbarOptions.showColumnPicker).toBe(true);
    });
  });

  describe('data input', () => {
    it('should accept BidBreakdownView array', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      expect(component.data()).toEqual(mockBidBreakdownViewData);
    });

    it('should maintain data reference integrity', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      const retrievedData = component.data();

      expect(retrievedData).toBe(mockBidBreakdownViewData);
    });
  });

  describe('user-specific storage', () => {
    it('should create unique storage key per user', () => {
      const userIds = ['user-1', 'user-2', 'user-3'];

      userIds.forEach((userId) => {
        jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue(userId);
        fixture.componentRef.setInput('data', mockBidBreakdownViewData);
        component.ngOnInit();

        expect(component.gridOptions.stateStoring.storageKey).toBe(`bid-breakdown-view-grid-user-state-${userId}`);
      });
    });

    it('should handle special characters in userId', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('user@example.com');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('');
      fixture.componentRef.setInput('data', mockBidBreakdownViewData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-view-grid-user-state-');
    });
  });

  describe('noDataInfoGraphic', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', []);
      component.ngOnInit();
    });

    afterEach(() => {
      // Clean up any remaining timers if they exist
      if (jest.isMockFunction(setTimeout)) {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
      }
    });

    it('should setup MutationObserver in ngAfterViewInit', () => {
      const observeSpy = jest.spyOn(MutationObserver.prototype, 'observe');

      component.ngAfterViewInit();

      expect(observeSpy).toHaveBeenCalledWith(component['elementRef'].nativeElement, {
        childList: true,
        subtree: true,
      });

      observeSpy.mockRestore();
    });

    it('should trigger MutationObserver callback when infographic is added to DOM', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);
      document.body.appendChild(mockInfographic);

      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);
      const disconnectSpy = jest.fn();

      // Create a real MutationObserver that we can control
      let observerCallback: MutationCallback;
      jest.spyOn(window, 'MutationObserver').mockImplementation((callback) => {
        observerCallback = callback;
        return {
          observe: jest.fn(),
          disconnect: disconnectSpy,
          takeRecords: jest.fn(),
        } as any;
      });

      component.ngAfterViewInit();

      // Simulate a mutation where the infographic is added
      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      observerCallback!([] as MutationRecord[], component['observer']!);

      expect(disconnectSpy).toHaveBeenCalled();

      // Fast-forward the 100ms setTimeout
      jest.advanceTimersByTime(100);

      // Verify the DOM was updated with links
      expect(mockMessage.innerHTML).toContain('estimate-takeoff');
      expect(mockMessage.querySelectorAll('a').length).toBe(6);

      document.body.removeChild(mockInfographic);
    });

    it('should not modify DOM when infographic is not found in mutation', () => {
      jest.useFakeTimers();
      const disconnectSpy = jest.fn();
      const querySelectorSpy = jest.spyOn(document, 'querySelector').mockReturnValue(null);

      let observerCallback: MutationCallback;
      jest.spyOn(window, 'MutationObserver').mockImplementation((callback) => {
        observerCallback = callback;
        return {
          observe: jest.fn(),
          disconnect: disconnectSpy,
          takeRecords: jest.fn(),
        } as any;
      });

      component.ngAfterViewInit();

      // Simulate a mutation where the infographic is NOT found
      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(null);
      observerCallback!([] as MutationRecord[], component['observer']!);

      expect(disconnectSpy).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      // Verify no DOM queries were attempted after the mutation check
      expect(querySelectorSpy).not.toHaveBeenCalledWith('#noDataInfographic .infographic-message');
    });

    it('should use fallback timeout to add text when infographic exists on init', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);
      document.body.appendChild(mockMessage);

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);
      const disconnectSpy = jest.spyOn(MutationObserver.prototype, 'disconnect');

      component.ngAfterViewInit();

      // Fast-forward the 200ms fallback timeout
      jest.advanceTimersByTime(200);

      expect(disconnectSpy).toHaveBeenCalled();
      // Verify the DOM was updated with the expected navigation links
      expect(mockMessage.innerHTML).toContain('estimate-takeoff');
      expect(mockMessage.querySelectorAll('a').length).toBe(6);

      disconnectSpy.mockRestore();
      document.body.removeChild(mockMessage);
    });

    it('should not modify DOM when fallback timeout fires but infographic not found', () => {
      jest.useFakeTimers();
      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(null);
      const querySelectorSpy = jest.spyOn(document, 'querySelector');
      const disconnectSpy = jest.fn();

      component['observer'] = { disconnect: disconnectSpy } as any;

      component.ngAfterViewInit();

      // Fast-forward the 200ms fallback timeout
      jest.advanceTimersByTime(200);

      expect(disconnectSpy).not.toHaveBeenCalled();
      // Verify no attempt to query for the message element since infographic doesn't exist
      expect(querySelectorSpy).not.toHaveBeenCalledWith('#noDataInfographic .infographic-message');
    });

    it('should translate all message parts and links', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);
      const translationSpy = jest.spyOn(mockTranslocoService, 'translate');

      component.ngAfterViewInit();
      jest.advanceTimersByTime(200);

      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.noDataMessagePart1');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.noDataMessagePart2');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.noDataMessagePart3');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.noDataMessagePart4');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.takeoff');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.indirectLabor');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.rentalEquipment');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.generalExpenses');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.subContractors');
      expect(translationSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownViewGrid.links.quotes');
    });

    it('should create clickable links with correct routes', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);

      component.ngAfterViewInit();
      jest.advanceTimersByTime(200);

      const links = mockMessage.querySelectorAll('a');
      expect(links.length).toBe(6);

      const routes = [
        '/estimate-takeoff',
        '/estimate-closeout/labor',
        '/estimate-closeout/rental-equipment',
        '/estimate-closeout/general-expenses',
        '/estimate-closeout/sub-contractors',
        '/estimate-closeout/quotes',
      ];

      links.forEach((link, index) => {
        expect(link.className).toBe('link');
        expect(link.getAttribute('href')).toBe('javascript:;');
        expect(link.getAttribute('onclick')).toContain(routes[index]);
      });
    });

    it('should navigate when link is clicked', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);
      document.body.appendChild(mockMessage);

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);

      component.ngAfterViewInit();
      jest.advanceTimersByTime(200);

      const links = mockMessage.querySelectorAll('a');
      const firstLink = links[0];

      // Simulate the custom event that the onclick handler creates
      const navigateEvent = new CustomEvent('navigate', { detail: '/estimate-takeoff', bubbles: true });
      firstLink.dispatchEvent(navigateEvent);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-takeoff']);

      document.body.removeChild(mockMessage);
    });

    it('should not add text if message element already has links', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      const existingLink = document.createElement('a');
      mockMessage.appendChild(existingLink);
      mockInfographic.appendChild(mockMessage);

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);

      const initialHTML = mockMessage.innerHTML;
      component.ngAfterViewInit();
      jest.advanceTimersByTime(200);

      expect(mockMessage.innerHTML).toBe(initialHTML);
    });

    it('should not throw error if message element is not found', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';

      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(null);

      expect(() => {
        component.ngAfterViewInit();
        jest.advanceTimersByTime(200);
      }).not.toThrow();
    });

    it('should disconnect observer and clean up on destroy', () => {
      jest.useFakeTimers();
      const mockInfographic = document.createElement('div');
      mockInfographic.id = 'noDataInfographic';
      const mockMessage = document.createElement('div');
      mockMessage.className = 'infographic-message';
      mockInfographic.appendChild(mockMessage);

      const removeEventListenerSpy = jest.spyOn(mockMessage, 'removeEventListener');
      jest.spyOn(component['elementRef'].nativeElement, 'querySelector').mockReturnValue(mockInfographic);
      jest.spyOn(document, 'querySelector').mockReturnValue(mockMessage);
      const disconnectSpy = jest.spyOn(MutationObserver.prototype, 'disconnect');

      component.ngAfterViewInit();
      jest.advanceTimersByTime(200);
      component.ngOnDestroy();

      expect(disconnectSpy).toHaveBeenCalled();
      expect(removeEventListenerSpy).toHaveBeenCalled();
      expect(mockMessage.innerHTML).toBe('');

      disconnectSpy.mockRestore();
    });

    it('should handle destroy gracefully when observer is null', () => {
      // Use existing component instead of creating new fixture
      component['observer'] = null;
      component['messageElement'] = null;

      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });
});
