import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownViewComponent } from './bid-breakdown-view.component';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { MockService } from 'ng-mocks';

describe('BidBreakdownViewComponent', () => {
  let component: BidBreakdownViewComponent;
  let fixture: ComponentFixture<BidBreakdownViewComponent>;
  let bidBreakdownFacade: BidBreakdownFacade;

  beforeEach(async () => {
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      clearSelectedBidBreakdownDefinition: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [BidBreakdownViewComponent],
      providers: [provideZoneChangeDetection(), { provide: BidBreakdownFacade, useValue: bidBreakdownFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownViewComponent);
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
