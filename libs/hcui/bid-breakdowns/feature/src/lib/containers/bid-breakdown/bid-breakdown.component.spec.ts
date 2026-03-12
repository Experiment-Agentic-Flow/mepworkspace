import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';;
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';
import { BidBreakdownComponent } from './bid-breakdown.component';

describe('BidBreakdownComponent', () => {
  let component: BidBreakdownComponent;
  let fixture: ComponentFixture<BidBreakdownComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;

  beforeEach(async () => {
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      clearSelectedBidBreakdownDefinition: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [BidBreakdownComponent],
      providers: [provideZoneChangeDetection(), { provide: BidBreakdownFacade, useValue: bidBreakdownFacade }],
    }).compileComponents();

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
});
