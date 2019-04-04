import { async, TestBed } from '@angular/core/testing';
import { TicksheetModule } from './ticksheet.module';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('TicksheetModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TicksheetModule, DevextremeTestDoublesModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TicksheetModule).toBeDefined();
  });
});
