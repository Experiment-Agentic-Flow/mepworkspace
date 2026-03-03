import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BidBreakdownsComponent } from './bid-breakdowns.component';

describe('BidBreakdownsComponent', () => {
  let component: BidBreakdownsComponent;
  let fixture: ComponentFixture<BidBreakdownsComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: ['System'],
      roundTotal: '10',
      autoAllocationMethod: 'Material',
    },
    {
      name: 'Unit',
      unallocatedCost: 56757,
      groupedBy: ['Unit'],
      roundTotal: '1000',
      autoAllocationMethod: 'Labour',
    },
  ];

  beforeEach(async () => {
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      loadBidBreakdownDefinitions: jest.fn(),
    });
    spyOnAllFunctions(bidBreakdownFacade);

    await TestBed.configureTestingModule({
      imports: [BidBreakdownsComponent],
      providers: [{ provide: BidBreakdownFacade, useValue: bidBreakdownFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownsComponent);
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

  describe('bidBreakdownData', () => {
    it('should return bid breakdown data from facade with correct structure', () => {
      const data = component.bidBreakdownData();

      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);
      expect(data).toEqual(mockBidBreakdownData);
      expect(data!.length).toBe(2);

      const firstItem = data![0];
      expect(firstItem.name).toBeDefined();
      expect(firstItem.unallocatedCost).toBeDefined();
      expect(firstItem.groupedBy).toBeDefined();
      expect(firstItem.roundTotal).toBeDefined();
      expect(firstItem.autoAllocationMethod).toBeDefined();
    });
  });
});
