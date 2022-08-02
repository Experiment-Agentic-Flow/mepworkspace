import { async, TestBed } from '@angular/core/testing';
import { TwineSpreadsheetModule } from './twine-spreadsheet.module';

describe(TwineSpreadsheetModule.name, () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineSpreadsheetModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineSpreadsheetModule).toBeDefined();
  });
});
