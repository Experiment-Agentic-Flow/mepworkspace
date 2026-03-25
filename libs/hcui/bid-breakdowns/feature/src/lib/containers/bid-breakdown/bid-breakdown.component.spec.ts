import { provideZoneChangeDetection, signal, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';
import { BidBreakdownComponent } from './bid-breakdown.component';
import { AllocationMethod, BidBreakdown } from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';

describe('BidBreakdownComponent', () => {
  let component: BidBreakdownComponent;
  let fixture: ComponentFixture<BidBreakdownComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;
  const mockBreakdowns = [
    {
      description: 'Test Breakdown',
    },
  ] as BidBreakdown[];
  beforeEach(async () => {
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      clearSelectedBidBreakdownDefinition: jest.fn(),
      loadBidBreakdowns: jest.fn(),
      selectedBidBreakdownDefinition: signal({
        id: '123',
        estimateId: '456',
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: ['System'],
        roundTotal: 10,
        autoAllocationMethod: 'Material' as AllocationMethod,
      }),
      bidBreakdownsLoaded: signal(true),
      bidBreakdowns: signal(mockBreakdowns),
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

  it('should clear selected bid breakdown on canDeactivate', () => {
    component.canDeactivate();
    expect(bidBreakdownFacade.clearSelectedBidBreakdownDefinition).toHaveBeenCalledTimes(1);
  });

  describe('ngOnInit', () => {
    it('should call loadBidBreakdowns from BidBreakdownFacade', () => {
      fixture.detectChanges();

      expect(bidBreakdownFacade.loadBidBreakdowns).toHaveBeenCalledTimes(1);
      expect(bidBreakdownFacade.loadBidBreakdowns).toHaveBeenCalledWith('123');
    });
  });

  describe('bidBreakdownsLoaded', () => {
    it('should reflect bidBreakdownsLoaded signal from BidBreakdownFacade', () => {
      expect(component.bidBreakdownsLoaded()).toBe(true);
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
