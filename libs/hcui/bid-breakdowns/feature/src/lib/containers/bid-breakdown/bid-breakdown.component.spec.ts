import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownComponent } from './bid-breakdown.component';

describe('BidBreakdownComponent', () => {
  let component: BidBreakdownComponent;
  let fixture: ComponentFixture<BidBreakdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BidBreakdownComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true on canDeactivate', () => {
    expect(component.canDeactivate()).toBe(true);
  });
});
