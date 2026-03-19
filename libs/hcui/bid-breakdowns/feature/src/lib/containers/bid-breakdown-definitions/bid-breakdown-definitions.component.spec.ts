import { signal } from '@angular/core';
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
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdownDefinitions: signal(mockBidBreakdownData),
      bidBreakdownDefinitionsLoaded: signal(true),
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

  describe('grid rendering', () => {
    it('should render grid when loaded and there are no bid breakdown definitions', () => {
      (bidBreakdownFacade as any).bidBreakdownDefinitions = signal([]);
      (bidBreakdownFacade as any).bidBreakdownDefinitionsLoaded = signal(true);

      fixture = TestBed.createComponent(BidBreakdownDefinitionsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const grid = fixture.nativeElement.querySelector('#bidBreakdownDefinitionsGridContainer');

      expect(grid).toBeTruthy();
    });

    it('should render grid when loaded and bid breakdown definitions exist', () => {
      (bidBreakdownFacade as any).bidBreakdownDefinitions = signal(mockBidBreakdownData);
      (bidBreakdownFacade as any).bidBreakdownDefinitionsLoaded = signal(true);

      fixture = TestBed.createComponent(BidBreakdownDefinitionsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const grid = fixture.nativeElement.querySelector('#bidBreakdownDefinitionsGridContainer');

      expect(grid).toBeTruthy();
    });

    it('should hide grid before definitions are loaded', () => {
      (bidBreakdownFacade as any).bidBreakdownDefinitions = signal([]);
      (bidBreakdownFacade as any).bidBreakdownDefinitionsLoaded = signal(false);

      fixture = TestBed.createComponent(BidBreakdownDefinitionsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const grid = fixture.nativeElement.querySelector('#bidBreakdownDefinitionsGridContainer');

      expect(grid).toBeFalsy();
    });
  });
});
