import { provideZoneChangeDetection, signal, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';
import { BidBreakdownComponent } from './bid-breakdown.component';
import { AllocationMethod, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';

describe('BidBreakdownComponent', () => {
  let component: BidBreakdownComponent;
  let fixture: ComponentFixture<BidBreakdownComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;
  const mockBreakdowns = [
    {
      description: 'Test Breakdown',
      total: 1000,
      totalPerQty: 100,
      quantity: 10,
      totalMaterialAndLabor: 800,
      material: 400,
      totalLaborHrs: 20,
      totalLabor: 400,
      labor: 300,
      laborHrs: 15,
      laborFact: 50,
      laborFactHrs: 3,
      indLabor: 50,
      indLaborHrs: 2,
      equipment: 50,
      genExp: 30,
      subcontractors: 20,
      quotes: 10,
      adjustments: 5,
      overhead: 40,
      markup: 45,
      materialPerQty: 40,
      totalLaborPerQty: 40,
      totalMaterialAndLaborPerQty: 80,
      equipmentPerQty: 5,
      genExpPerQty: 3,
      subcontractorsPerQty: 2,
      quotesPerQty: 1,
      overheadPerQty: 4,
      markupPerQty: 4.5,
      adjustmentsPerQty: 0.5,
    },
  ] as BidBreakdownView[];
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
    it('should call loadBidBreakdowns from BidBreakdownFacadefacade', () => {
      fixture.detectChanges();

      expect(bidBreakdownFacade.loadBidBreakdowns).toHaveBeenCalledTimes(1);
      expect(bidBreakdownFacade.loadBidBreakdowns).toHaveBeenCalledWith('123');
    });
  });

  describe('bidBreakdownsLoaded', () => {
    it('should reflect bidBreakdownsLoaded signal from BidBreakdownFacadefacade', () => {
      expect(component.bidBreakdownsLoaded()).toBe(true);
    });
  });
  describe('bidBreakdowns', () => {
    it('should return bid breakdowns from BidBreakdownFacadefacade', () => {
      const data = component.bidBreakdowns();

      expect(data).toBeDefined();
      expect(Array.isArray(data)).toBe(true);
      expect(data).toEqual(mockBreakdowns);
    });
  });
});
