import { async, TestBed } from '@angular/core/testing';
import { AdminpicklistModule } from './adminpicklist.module';

describe('AdminpicklistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [AdminpicklistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(AdminpicklistModule).toBeDefined();
  });
});
