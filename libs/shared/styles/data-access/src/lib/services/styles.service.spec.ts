
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StylesService } from './styles.service';

describe('StylesService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        StylesService,
      ],
    })
  );

  it('should be created', () => {
    const service: StylesService = TestBed.inject(StylesService);
    expect(service).toBeTruthy();
  });

  describe('getStyles', () => {
    it('should return the styles  successfully ', () => {
      const subject: StylesService = TestBed.inject(StylesService);
      const results = [];
      subject.getStyles().subscribe(result => results.push(result));
      expect(results.length).toBeGreaterThan(0);
    });
  });

});