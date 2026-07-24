import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import {
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
  CalculationStatusState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockModule, MockService } from 'ng-mocks';
import { BidBreakdownDefinitionsComponent } from './bid-breakdown-definitions.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('BidBreakdownDefinitionsComponent', () => {
  let component: BidBreakdownDefinitionsComponent;
  let fixture: ComponentFixture<BidBreakdownDefinitionsComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;
  let calculationStatus: WritableSignal<CalculationStatusState>;

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      id: '1',
      estimateId: 'estimate1',
      name: 'System',
      groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
    {
      id: '2',
      estimateId: 'estimate1',
      name: 'Unit',
      groupedBy: [{ fieldName: 'Unit' }] as BidBreakdownGroupBy[],
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
  ];

  beforeEach(async () => {
    jest.resetAllMocks();
    calculationStatus = signal<CalculationStatusState>('PendingCalculation');

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      bidBreakdownDefinitionsLoaded: signal(true),
      calculationStatus,
      loadBidBreakdownDefinitions: jest.fn(),
    });
    spyOnAllFunctions(bidBreakdownFacade);

    await TestBed.configureTestingModule({
      imports: [BidBreakdownDefinitionsComponent, MockModule(SharedUserInterfaceMepSpinnerModule)],
      providers: [{ provide: BidBreakdownFacade, useValue: bidBreakdownFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownDefinitionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call loadBidBreakdownDefinitions from facade', () => {
      fixture.detectChanges();

      expect(bidBreakdownFacade.loadBidBreakdownDefinitions).toHaveBeenCalledTimes(1);
    });
  });

  describe('bidBreakdownDefinitionsLoaded', () => {
    it('should reflect bidBreakdownDefinitionsLoaded signal from facade', () => {
      expect(component.bidBreakdownDefinitionsLoaded()).toBe(true);
    });
  });

  describe('bidBreakdownDefinitions', () => {
    it('should return bid breakdown definitions from facade', () => {
      const data = component.bidBreakdownDefinitions();

      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);
      expect(data).toEqual(mockBidBreakdownData);
    });
  });
});
