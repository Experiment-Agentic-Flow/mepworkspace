import { async, TestBed } from '@angular/core/testing';
import { ScheduleitemsModule } from './scheduleitems.module';

describe('ScheduleitemsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ScheduleitemsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ScheduleitemsModule).toBeDefined();
  });
});
