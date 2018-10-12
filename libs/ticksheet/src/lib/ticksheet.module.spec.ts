import { async, TestBed } from '@angular/core/testing';
import { TicksheetModule } from './ticksheet.module';

describe('TicksheetModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TicksheetModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TicksheetModule).toBeDefined();
  });
});
