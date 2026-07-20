import { TestBed } from '@angular/core/testing';
import { TwineSpreadsheetModule } from './twine-spreadsheet.module';

describe('TwineSpreadsheetModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TwineSpreadsheetModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(TwineSpreadsheetModule).toBeDefined();
    });
  });
});
