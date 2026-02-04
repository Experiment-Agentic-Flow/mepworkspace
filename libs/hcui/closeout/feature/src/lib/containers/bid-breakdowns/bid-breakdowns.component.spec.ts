import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BidBreakdownsComponent } from './bid-breakdowns.component';

describe('BidBreakdownsComponent', () => {
  let component: BidBreakdownsComponent;
  let fixture: ComponentFixture<BidBreakdownsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BidBreakdownsComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
