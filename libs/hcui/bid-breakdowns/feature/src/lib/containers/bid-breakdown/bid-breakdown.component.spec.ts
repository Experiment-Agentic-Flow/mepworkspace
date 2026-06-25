import { provideZoneChangeDetection, signal, WritableSignal, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';
import { BidBreakdownComponent } from './bid-breakdown.component';
import {
  AllocationMethod,
  BidBreakdown,
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
  CalculationStatusState,
  LoadBidBreakdownState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';

describe('BidBreakdownComponent', () => {
  let component: BidBreakdownComponent;
  let fixture: ComponentFixture<BidBreakdownComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;
  let loadBidBreakdownState: WritableSignal<LoadBidBreakdownState>;
  let calculationStatus: WritableSignal<CalculationStatusState>;
  const mockBreakdowns = [
    {
      description: 'Test Breakdown',
    },
  ] as BidBreakdown[];
  beforeEach(async () => {
    loadBidBreakdownState = signal<LoadBidBreakdownState>('Loading');
    calculationStatus = signal<CalculationStatusState>('PendingCalculation');
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      initBidBreakdownView: jest.fn(),
      selectedBidBreakdownDefinition: signal({
        id: '123',
        estimateId: '456',
        name: 'System',
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Material' as AllocationMethod,
      } as BidBreakdownDefinition),
      bidBreakdowns: signal(mockBreakdowns),
      loadBidBreakdownState,
      calculationStatus,
    });
    spyOnAllFunctions(bidBreakdownFacade);

    await TestBed.configureTestingModule({
      imports: [BidBreakdownComponent],
      providers: [provideZoneChangeDetection(), { provide: BidBreakdownFacade, useValue: bidBreakdownFacade }],
    })
      .overrideComponent(BidBreakdownComponent, {
        remove: { imports: [BidBreakdownGridComponent] },
        add: { schemas: [NO_ERRORS_SCHEMA] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BidBreakdownComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call initBidBreakdownView from BidBreakdownFacade', () => {
      fixture.detectChanges();

      expect(bidBreakdownFacade.initBidBreakdownView).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call stopBidBreakdownCalculationHub when component is destroyed', () => {
      fixture.destroy();

      expect(bidBreakdownFacade.stopBidBreakdownCalculationHub).toHaveBeenCalledTimes(1);
    });
  });

  describe('isLoading', () => {
    ['Loading', 'Calculating'].forEach((state) => {
      it(`should return true when loadBidBreakdownState is ${state}`, () => {
        loadBidBreakdownState.set(state as LoadBidBreakdownState);
        expect(component.isLoading()).toBe(true);
      });
    });
    ['Success', 'Error', 'Init'].forEach((state) => {
      it(`should return false when loadBidBreakdownState is ${state}`, () => {
        loadBidBreakdownState.set(state as LoadBidBreakdownState);
        expect(component.isLoading()).toBe(false);
      });
    });
  });

  describe('isSuccess', () => {
    it('should return true when loadBidBreakdownState is Success', () => {
      loadBidBreakdownState.set('Success');
      expect(component.isSuccess()).toBe(true);
    });

    ['Loading', 'Calculating', 'Error', 'Init'].forEach((state) => {
      it(`should return false when loadBidBreakdownState is ${state}`, () => {
        loadBidBreakdownState.set(state as LoadBidBreakdownState);
        expect(component.isSuccess()).toBe(false);
      });
    });
  });

  describe('bidBreakdowns', () => {
    it('should return bid breakdowns from BidBreakdownFacade', () => {
      const data = component.bidBreakdowns();

      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);
      expect(data).toEqual(mockBreakdowns);
    });
  });
});
