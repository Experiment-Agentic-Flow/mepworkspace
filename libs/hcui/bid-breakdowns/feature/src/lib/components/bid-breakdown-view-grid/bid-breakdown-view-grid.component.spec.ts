import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownViewGridComponent } from './bid-breakdown-view-grid.component';

describe('BidBreakdownViewGridComponent', () => {
  let component: BidBreakdownViewGridComponent;
  let fixture: ComponentFixture<BidBreakdownViewGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BidBreakdownViewGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BidBreakdownViewGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
