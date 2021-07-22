
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ScalesService,
      ],
    })
  );

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
  });

  describe('getScales', () => {
    it('should return the scales  successfully ', () => {
      const subject: ScalesService = TestBed.inject(ScalesService);
      const results = [];
      subject.getScales().subscribe(result => results.push(result));
      expect(results.length).toBeGreaterThan(0);
    });
  });
  
});
