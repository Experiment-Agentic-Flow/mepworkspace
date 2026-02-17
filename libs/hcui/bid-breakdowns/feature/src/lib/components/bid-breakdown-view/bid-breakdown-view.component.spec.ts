import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownViewComponent } from './bid-breakdown-view.component';

describe('BidBreakdownViewComponent', () => {
  let component: BidBreakdownViewComponent;
  let fixture: ComponentFixture<BidBreakdownViewComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BidBreakdownViewComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownViewComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
