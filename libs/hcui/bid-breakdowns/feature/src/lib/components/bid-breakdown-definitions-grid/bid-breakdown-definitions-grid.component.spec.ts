import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownDefinitionView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { BidBreakdownDefinitionsGridComponent } from './bid-breakdown-definitions-grid.component';
import { BidBreakdownDefinitionsGridConfig } from './configuration/bid-breakdown-definitions-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';

// Unmock the component for this test file
jest.unmock('./bid-breakdown-definitions-grid.component');

describe('BidBreakdownDefinitionsGridComponent', () => {
  let component: BidBreakdownDefinitionsGridComponent;
  let fixture: ComponentFixture<BidBreakdownDefinitionsGridComponent>;
  let mockAuthenticateApi: AuthenticateApi;
  let bidBreakdownFacade: BidBreakdownFacade;
  let routerMock: { navigate: jest.Mock };
  let bidBreakdownGridConfig: BidBreakdownDefinitionsGridConfig;
  let translocoService: TranslocoService;

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      id: 'bid-1',
      estimateId: 'est-1',
      name: 'Test Item 1',
      groupedBy: [{ fieldName: 'Phase', categoryId: null, isWBSGrouping: true, order: 0 }],
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
    {
      id: 'bid-2',
      estimateId: 'est-1',
      name: 'Test Item 2',
      groupedBy: [{ fieldName: 'Material', categoryId: null, isWBSGrouping: true, order: 0 }],
      roundTotal: 0,
      autoAllocationMethod: 'Material',
    },
  ];

  /**
   * Creates a new component instance. Call this when a specific userId is needed,
   * since the storageKey is set during construction.
   */
  function createFixture(userId = 'test-user-123'): void {
    mockAuthenticateApi.userId = signal(userId);
    fixture = TestBed.createComponent(BidBreakdownDefinitionsGridComponent);
    component = fixture.componentInstance;
  }

  beforeEach(async () => {
    mockAuthenticateApi = MockService(AuthenticateApi, {
      userId: signal('test-user-123'),
    });
    bidBreakdownGridConfig = MockService(BidBreakdownDefinitionsGridConfig);
    bidBreakdownGridConfig.getGridOptions = jest.fn().mockReturnValue({
      dataSource: [],
      stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
    } as unknown as MEPGridOptions);

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      bidBreakdownDefinitionsLoaded: signal(true),
      loadBidBreakdownDefinitions: jest.fn(),
      selectedBidBreakdownDefinition: signal(null),
      selectBidBreakdownDefinition: jest.fn(),
    });
    spyOnAllFunctions(bidBreakdownFacade);

    routerMock = { navigate: jest.fn() };

    translocoService = MockService(TranslocoService, {
      translate: jest.fn().mockImplementation((key: string) => key),
    });

    await TestBed.configureTestingModule({
      imports: [
        BidBreakdownDefinitionsGridComponent,
        MockModule(SharedUserInterfaceMepGridModule),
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
        { provide: TranslocoService, useValue: translocoService },
      ],
    })
      .overrideComponent(BidBreakdownDefinitionsGridComponent, {
        set: {
          providers: [{ provide: BidBreakdownDefinitionsGridConfig, useValue: bidBreakdownGridConfig }],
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

    it('should set per-user storageKey with userId', () => {
      expect(component.gridOptions.stateStoring!.storageKey).toBe(
        'bid-breakdown-definitions-grid-user-state-test-user-123'
      );
    });

    it('should not throw and not set storageKey when stateStoring is null', () => {
      bidBreakdownGridConfig.getGridOptions = jest.fn().mockReturnValue({
        dataSource: [],
        stateStoring: null,
      } as unknown as MEPGridOptions);
      expect(() => createFixture()).not.toThrow();
      expect(component.gridOptions.stateStoring).toBeNull();
    });

    it('should not throw and not set storageKey when stateStoring is undefined', () => {
      bidBreakdownGridConfig.getGridOptions = jest.fn().mockReturnValue({
        dataSource: [],
        stateStoring: undefined,
      } as unknown as MEPGridOptions);
      expect(() => createFixture()).not.toThrow();
      expect(component.gridOptions.stateStoring).toBeUndefined();
    });

    it('should set dataSource to transformed view data after input change', () => {
      const translateSpy = jest.spyOn(translocoService, 'translate');

      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();

      const dataSource = component.gridOptions.dataSource as BidBreakdownDefinitionView[];
      expect(dataSource).toBeDefined();
      expect(dataSource.length).toBe(mockBidBreakdownData.length);

      // Item 1: roundTotal is non-zero, kept as-is
      expect(dataSource[0]).toEqual<BidBreakdownDefinitionView>({
        id: 'bid-1',
        estimateId: 'est-1',
        name: 'Test Item 1',
        fieldName: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.Phase',
        roundTotal: 1000,
        autoAllocationMethod: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.labour',
        unallocatedCost: 0,
      });

      // Item 2: roundTotal is 0, replaced by translated key
      expect(dataSource[1]).toEqual<BidBreakdownDefinitionView>({
        id: 'bid-2',
        estimateId: 'est-1',
        name: 'Test Item 2',
        fieldName: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.Material',
        roundTotal: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.noRounding',
        autoAllocationMethod: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.material',
        unallocatedCost: 0,
      });

      // Verify translate was called for each translated field
      expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownDefinitionsGrid.Phase');
      expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownDefinitionsGrid.labour');
      expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownDefinitionsGrid.material');
      expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownDefinitionsGrid.noRounding');
    });

    it('should initialize with empty dataSource for default empty input', () => {
      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should not set dataSource when bidBreakdownDefinitionsLoaded is false', () => {
      bidBreakdownFacade.bidBreakdownDefinitionsLoaded = signal(false);
      createFixture();
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should join multiple groupedBy values with " > " separator', () => {
      const multiGroupData: BidBreakdownDefinition[] = [
        {
          id: 'bid-multi',
          estimateId: 'est-1',
          name: 'Multi Group Item',
          groupedBy: [
            { fieldName: 'Phase', categoryId: null, isWBSGrouping: true, order: 0 },
            { fieldName: 'Work Area', categoryId: null, isWBSGrouping: true, order: 1 },
          ],
          roundTotal: 500,
          autoAllocationMethod: 'Labour',
        },
      ];

      fixture.componentRef.setInput('data', multiGroupData);
      fixture.detectChanges();

      const dataSource = component.gridOptions.dataSource as BidBreakdownDefinitionView[];
      expect(dataSource[0].fieldName).toBe(
        'bidBreakdownFeature.bidBreakdownDefinitionsGrid.Phase > bidBreakdownFeature.bidBreakdownDefinitionsGrid.Work Area'
      );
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
          groupedBy: [{ fieldName: 'Work Area', categoryId: null, isWBSGrouping: true, order: 0 }],
          roundTotal: 1125,
          autoAllocationMethod: 'None',
        },
      ];

      fixture.componentRef.setInput('data', newData);
      fixture.detectChanges();

      expect((component.gridOptions.dataSource as BidBreakdownDefinitionView[]).length).toBe(1);
    });
  });

  describe('onRowDblClick', () => {
    const mockView: BidBreakdownDefinitionView = {
      id: 'bid-1',
      estimateId: 'est-1',
      name: 'Test Item 1',
      fieldName: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.Phase',
      roundTotal: 1000,
      autoAllocationMethod: 'bidBreakdownFeature.bidBreakdownDefinitionsGrid.Labor',
      unallocatedCost: 0,
    };

    beforeEach(() => {
      fixture.componentRef.setInput('data', mockBidBreakdownData);
      fixture.detectChanges();
    });

    it('should select the matching original definition on facade when row is double clicked', () => {
      component.gridOptions.onRowDblClick!({ data: mockView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(bidBreakdownFacade.selectBidBreakdownDefinition).toHaveBeenCalledWith(mockBidBreakdownData[0]);
    });

    it('should navigate to bid-breakdown-view when row is double clicked', () => {
      component.gridOptions.onRowDblClick!({ data: mockView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(routerMock.navigate).toHaveBeenCalledWith(['/bid-breakdown-view']);
    });

    it('should not select or navigate when no matching definition is found', () => {
      const unknownView: BidBreakdownDefinitionView = { ...mockView, id: 'non-existent-id' };

      component.gridOptions.onRowDblClick!({ data: unknownView } as RowDblClickEvent<BidBreakdownDefinitionView>);

      expect(bidBreakdownFacade.selectBidBreakdownDefinition).not.toHaveBeenCalled();
      expect(routerMock.navigate).not.toHaveBeenCalled();
    });
  });
});
