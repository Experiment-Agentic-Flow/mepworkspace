import { async, TestBed } from '@angular/core/testing';
import { ScheduleItemsModule } from './schedule-items.module';

describe('ScheduleItemsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ScheduleItemsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ScheduleItemsModule).toBeDefined();
  });
});