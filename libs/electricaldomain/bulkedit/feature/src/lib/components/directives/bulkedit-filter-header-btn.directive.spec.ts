import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditFilterHeaderBtnDirective } from './bulkedit-filter-header-btn.directive';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('BulkEditFilterHeaderBtnDirective', () => {
  let directive: BulkEditFilterHeaderBtnDirective;
  let fixture: ComponentFixture<BulkEditFilterHeaderBtnDirective>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditFilterHeaderBtnDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditFilterHeaderBtnDirective);
    directive = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(directive).toBeTruthy();
  });
});
