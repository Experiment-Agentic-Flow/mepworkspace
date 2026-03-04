import { Injectable, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownDefinitionView } from '@hcworkspace/hcui/bid-breakdowns/model';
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
    (_data: BidBreakdownDefinition[]) =>
      ({
        dataSource: [],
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
  let routerMock: { navigate: jest.Mock };

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      id: 'bid-1',
      estimateId: 'est-1',
      name: 'Test Item 1',
      groupedBy: ['Phase'],
      roundTotal: 1000,
      autoAllocationMethod: 'Labor',
    },
    {
      id: 'bid-2',
      estimateId: 'est-1',
      name: 'Test Item 2',
      groupedBy: ['Material'],
      roundTotal: 250,
      autoAllocationMethod: 'Material',
    },
  ];

  /**
   * Creates a new component instance. Call this when a specific userId is needed,
   * since the storageKey is set during construction.
   */
  function createFixture(userId = 'test-user-123'): void {
    (mockAuthenticateApi as unknown as { userId: unknown }).userId = signal(userId);
    fixture = TestBed.createComponent(BidBreakdownGridComponent);
    component = fixture.componentInstance;
    mockGridConfig = fixture.debugElement.injector.get(BidBreakdownGridConfig) as unknown as MockBidBreakdownGridConfig;
  }

  beforeEach(async () => {
    mockAuthenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-123'),
    });

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      loaded: signal(true),
      loadBidBreakdownDefinitions: jest.fn(),
      selectedBidBreakdownDefinition: signal(null),
      selectBidBreakdownDefinition: jest.fn(),
    });

    spyOnAllFunctions(bidBreakdownFacade);
    routerMock = { navigate: jest.fn() };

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
        { provide: Router, useValue: routerMock },
      ],
    })
      .overrideComponent(BidBreakdownGridComponent, {
        set: {
          providers: [{ provide: BidBreakdownGridConfig, useClass: MockBidBreakdownGridConfig }],
        },
      })
      .compileComponents();

    createFixture();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor initialization', () => {
    it('should initialize grid options', () => {
      expect(component.gridOptions).toBeDefined();
    });

    it('should call getGridOptions with empty array on construction', () => {
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith([]);
    });

    it('should set per-user storageKey with userId', () => {
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
    });

    it('should set dataSource to transformed view data after input change', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();

      const dataSource = component.gridOptions.dataSource as BidBreakdownDefinitionView[];
      expect(dataSource).toBeDefined();
      expect(dataSource.length).toBe(mockBidBreakdownData.length);
    });

    it('should initialize with empty dataSource for default empty input', () => {
      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should not set dataSource when loaded is false', () => {
      (bidBreakdownFacade as unknown as { loaded: ReturnType<typeof signal> }).loaded = signal(false);
      createFixture();
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should update dataSource when data input changes', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
      expect((component.gridOptions.dataSource as BidBreakdownDefinitionView[]).length).toBe(2);

      const newData: BidBreakdownDefinition[] = [
        {
          id: 'bid-3',
          estimateId: 'est-2',
          name: 'Test Item 3',
          groupedBy: ['Work Area'],
          roundTotal: 1125,
          autoAllocationMethod: 'None',
        },
      ];

      fixture.componentRef.setInput('data', newData);
      fixture.detectChanges();

      expect((component.gridOptions.dataSource as BidBreakdownDefinitionView[]).length).toBe(1);
    });
  });

  describe('grid options', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
    });

    it('should have dataSource populated with transformed view data', () => {
      const dataSource = component.gridOptions.dataSource as BidBreakdownDefinitionView[];
      expect(dataSource).toBeDefined();
      expect(dataSource.length).toBe(mockBidBreakdownData.length);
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
        id: `bid-${i}`,
        estimateId: 'est-1',
        name: `Item ${i + 1}`,
        groupedBy: [i % 2 === 0 ? 'Phase' : 'Material'],
        roundTotal: i * 100,
        autoAllocationMethod: i % 2 === 0 ? 'Labor' : ('Material' as const),
      }));

      fixture.componentRef.setInput('data', largeDataSet);
      fixture.detectChanges();

      expect((component.gridOptions.dataSource as BidBreakdownDefinitionView[]).length).toBe(1000);
      expect(component.data().length).toBe(1000);
    });

    it('should maintain data reference integrity', () => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      const retrievedData = component.data();

      expect(retrievedData).toBe(mockBidBreakdownData);
    });
  });

  describe('integration with grid config', () => {
    it('should call grid config service once on construction with empty array', () => {
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith([]);
    });

    it('should override storageKey while retaining other grid options from config', () => {
      // The mock config returns storageKey: 'test-key' — the component must override it
      // while keeping other options (keyExpr: 'name', columns: [], enabled: true) from the config.
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
      expect(component.gridOptions.stateStoring.enabled).toBe(true);
      expect(component.gridOptions.keyExpr).toBe('name');
      expect(component.gridOptions.columns).toEqual([]);
    });
  });

  describe('user-specific storage', () => {
    it('should create storage key using the current userId', () => {
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-test-user-123');
    });

    it('should create unique storage key per user', () => {
      createFixture('user-1');
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-user-1');
    });

    it('should handle special characters in userId', () => {
      createFixture('user@example.com');
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-user@example.com');
    });

    it('should handle empty userId gracefully', () => {
      createFixture('');
      expect(component.gridOptions.stateStoring.storageKey).toBe('bid-breakdown-grid-user-state-');
    });
  });

  describe('onRowDblClick', () => {
    const mockView: BidBreakdownDefinitionView = {
      id: 'bid-1',
      estimateId: 'est-1',
      name: 'Test Item 1',
      groupedBy: 'bidBreakdownFeature.bidBreakdownsGrid.Phase',
      roundTotal: 1000,
      autoAllocationMethod: 'bidBreakdownFeature.bidBreakdownsGrid.Labor',
      unallocatedCost: 0,
    };

    beforeEach(() => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
    });

    it('should select the matching original definition on facade when row is double clicked', () => {
      component.gridOptions.onRowDblClick({ data: mockView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(bidBreakdownFacade.selectBidBreakdownDefinition).toHaveBeenCalledWith(mockBidBreakdownData[0]);
    });

    it('should navigate to bid-breakdown-view when row is double clicked', () => {
      component.gridOptions.onRowDblClick({ data: mockView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(routerMock.navigate).toHaveBeenCalledWith(['/bid-breakdown-view']);
    });

    it('should not call selectBidBreakdownDefinition when id does not match', () => {
      const unknownView: BidBreakdownDefinitionView = { ...mockView, id: 'unknown-id' };

      component.gridOptions.onRowDblClick({ data: unknownView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(bidBreakdownFacade.selectBidBreakdownDefinition).not.toHaveBeenCalled();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/bid-breakdown-view']);
    });
  });
});
