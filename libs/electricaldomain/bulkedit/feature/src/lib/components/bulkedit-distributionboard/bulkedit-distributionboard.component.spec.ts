import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditDistributionBoardComponent } from './bulkedit-distributionboard.component';

describe('BulkEditDistributionBoardComponent', () => {
  let component: BulkEditDistributionBoardComponent;
  let fixture: ComponentFixture<BulkEditDistributionBoardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditDistributionBoardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditDistributionBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
