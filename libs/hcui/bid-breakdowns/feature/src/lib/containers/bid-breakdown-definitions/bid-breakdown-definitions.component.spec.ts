import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockModule, MockService } from 'ng-mocks';
import { BidBreakdownDefinitionsComponent } from './bid-breakdown-definitions.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('BidBreakdownDefinitionsComponent', () => {
  let component: BidBreakdownDefinitionsComponent;
  let fixture: ComponentFixture<BidBreakdownDefinitionsComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;
  let calculationStatus: WritableSignal<string>;

  const mockBidBreakdownData: BidBreakdownDefinition[] = [
    {
      id: '1',
      estimateId: 'estimate1',
      name: 'System',
      groupedBy: ['System'],
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
    {
      id: '2',
      estimateId: 'estimate1',
      name: 'Unit',
      groupedBy: ['Unit'],
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
  ];

  beforeEach(async () => {
    calculationStatus = signal('');

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      bidBreakdownDefinitionsLoaded: signal(true),
      calculationStatus,
      loadBidBreakdownDefinitions: jest.fn(),
      getCalculationStatus: jest.fn(),
      startCalculation: jest.fn(),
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

    it('should call getCalculationStatus from bidBreakdownFacade', () => {
      fixture.detectChanges();

      expect(bidBreakdownFacade.getCalculationStatus).toHaveBeenCalledTimes(1);
    });
  });

  describe('calculation status effect', () => {
    it('should not call forceCalculation when status is not Waiting', () => {
      calculationStatus.set('Completed');
      fixture.detectChanges();

      expect(bidBreakdownFacade.forceCalculation).not.toHaveBeenCalled();
    });

    it('should call forceCalculation when calculationStatus is Waiting', () => {
      calculationStatus.set('Waiting');
      fixture.detectChanges();

      expect(bidBreakdownFacade.forceCalculation).toHaveBeenCalledTimes(1);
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
