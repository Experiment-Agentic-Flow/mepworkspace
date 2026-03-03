import { Injectable, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BidBreakdownGridComponent } from './bid-breakdown-grid.component';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-grid.component');

@Injectable()
class MockBidBreakdownGridConfig {
  getGridOptions = jest.fn(
    (data: BidBreakdownDefinition[]) =>
      ({
        dataSource: data,
        keyExpr: 'name',
        columns: [],
        stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
      }) as MEPGridOptions
  );
}

describe('BidBreakdownGridComponent', () => {
  let component: BidBreakdownGridComponent;
  let fixture: ComponentFixture<BidBreakdownGridComponent>;
  let mockGridConfig: MockBidBreakdownGridConfig;
  let mockAuthenticateApi: AuthenticateApi;
  let bidBreakdownFacade: BidBreakdownFacade;

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      name: 'Test Item 1',
      unallocatedCost: 1000,
      groupedBy: 'Phase',
      roundTotal: 1000,
      autoAllocationMethod: 'Even',
    },
    {
      name: 'Test Item 2',
      unallocatedCost: 250,
      groupedBy: 'Cost Code',
      roundTotal: 250,
      autoAllocationMethod: 'Proportional',
    },
  ];

  beforeEach(async () => {
    mockAuthenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-123'),
    });

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      loadBidBreakdownDefinitions: jest.fn(),
      selectedBidBreakdownDefinition: signal(null),
      selectBidBreakdownDefinition: jest.fn(),
    });

    spyOnAllFunctions(bidBreakdownFacade);
    const routerMock = {
      navigate: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownGridComponent,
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
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
        { provide: Router, useFactory: () => routerMock },
      ],
    })
      .overrideComponent(BidBreakdownGridComponent, {
        set: {
          providers: [{ provide: BidBreakdownGridConfig, useClass: MockBidBreakdownGridConfig }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(BidBreakdownGridConfig) as unknown as MockBidBreakdownGridConfig;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize grid options', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
    });

    it('should call getGridOptions with the data from input', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(mockBidBreakdownData);
    });

    it('should set per-user storageKey with userId', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
    });

    it('should handle empty data array', () => {
      fixture.componentRef.setInput('data', []);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith([]);
      expect(component.gridOptions).toBeDefined();
    });

    it('should preserve storageKey format for different user IDs', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('different-user-456');
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-different-user-456');
    });

    it('should initialize with default empty array if no data provided', () => {
      // Don't set input, use default value
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith([]);
    });

    it('should update grid options when data input changes', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      const firstCallArgs = mockGridConfig.getGridOptions.mock.calls[0][0];
      expect(firstCallArgs).toBe(mockBidBreakdownData);

      const newData: BidBreakdownDefinition[] = [
        {
          name: 'Test Item 3',
          unallocatedCost: 1125,
          groupedBy: 'Work Area',
          roundTotal: 1125,
          autoAllocationMethod: 'Manual',
        },
      ];

      fixture.componentRef.setInput('data', newData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(newData);
    });
  });

  describe('grid options', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();
    });

    it('should have correct dataSource from config', () => {
      expect(component.gridOptions.dataSource).toBe(mockBidBreakdownData);
    });

    it('should have stateStoring enabled', () => {
      expect(component.gridOptions.stateStoring.enabled).toBe(true);
    });

    it('should use localStorage for state storing', () => {
      expect(component.gridOptions.stateStoring.type).toBe('localStorage');
    });

    it('should have keyExpr defined', () => {
      expect(component.gridOptions.keyExpr).toBe('name');
    });
  });

  describe('data input', () => {
    it('should accept BidBreakdownDefinition array', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      expect(component.data()).toEqual(mockBidBreakdownData);
    });

    it('should handle large data sets', () => {
      const largeDataSet: BidBreakdownDefinition[] = Array.from({ length: 1000 }, (_, i) => ({
        name: `Item ${i + 1}`,
        unallocatedCost: Math.random() * 100000,
        groupedBy: i % 2 === 0 ? 'Phase' : 'Cost Code',
        roundTotal: Math.random() * 100000,
        autoAllocationMethod: i % 3 === 0 ? 'Even' : i % 3 === 1 ? 'Proportional' : 'Manual',
      }));

      fixture.componentRef.setInput('data', largeDataSet);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(largeDataSet);
      expect(component.data().length).toBe(1000);
    });

    it('should maintain data reference integrity', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      const retrievedData = component.data();

      expect(retrievedData).toBe(mockBidBreakdownData);
    });
  });

  describe('integration with grid config', () => {
    it('should pass correct data to grid config service', () => {
      const customData: BidBreakdownDefinition[] = [
        {
          name: 'Custom Item',
          unallocatedCost: 98901,
          groupedBy: 'Custom Group',
          roundTotal: '98901.00',
          autoAllocationMethod: 'Custom',
        },
      ];

      fixture.componentRef.setInput('data', customData);
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(customData);
    });

    it('should retain grid options returned from config', () => {
      const customGridOptions: MEPGridOptions = {
        dataSource: mockBidBreakdownData,
        keyExpr: 'customKey',
        columns: [{ dataField: 'description' }],
        stateStoring: { enabled: false, type: 'localStorage' as const, storageKey: 'custom-key' },
      };

      mockGridConfig.getGridOptions.mockReturnValue(customGridOptions);
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      // Storage key should be overridden even if config returns different value
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
      // Other properties should be retained
      expect(component.gridOptions.keyExpr).toBe('customKey');
      expect(component.gridOptions.columns).toEqual([{ dataField: 'description' }]);
    });
  });

  describe('user-specific storage', () => {
    it('should create unique storage key per user', () => {
      const userIds = ['user-1', 'user-2', 'user-3'];

      userIds.forEach((userId) => {
        jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue(userId);
        fixture.componentRef.setInput('data', mockBidBreakdownData);
        component.ngOnInit();

        expect(component.gridOptions.stateStoring.storageKey).toBe(`bid-breakdown-grid-user-state-${userId}`);
      });
    });

    it('should handle special characters in userId', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('user@example.com');
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      jest.spyOn(mockAuthenticateApi, 'userId').mockReturnValue('');
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-');
    });
  });
  describe('onRowDblClick', () => {
    it('should set selected bid breakdown item on facade when row is double clicked', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      const mockEvent = {
        data: mockBidBreakdownData[0],
      };

      component.gridOptions.onRowDblClick(mockEvent as RowDblClickEvent<BidBreakdownDefinition>);

      expect(bidBreakdownFacade.selectBidBreakdownDefinition).toHaveBeenCalledWith(mockBidBreakdownData[0]);
    });

    it('should navigate to bid-breakdown-view when row is double clicked', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      fixture.componentRef.setInput('data', mockBidBreakdownData);
      component.ngOnInit();

      const mockEvent = {
        data: mockBidBreakdownData[0],
      };

      component.gridOptions.onRowDblClick(mockEvent as RowDblClickEvent<BidBreakdownDefinition>);

      expect(routerSpy).toHaveBeenCalledWith(['/bid-breakdown-view']);
    });
  });
});
