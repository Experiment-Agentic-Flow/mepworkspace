import { TestBed, inject } from '@angular/core/testing';
import { DateutilsService } from './dateutils.service';

describe('DateutilsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [DateutilsService],
    })
  );

  it('should be created', () => {
    const service: DateutilsService = TestBed.inject(DateutilsService);
    expect(service).toBeTruthy();
  });

  describe('compareDate', () => {
    it('should return 0 if dates are equal', inject([DateutilsService], (service: DateutilsService) => {
      const date1 = new Date(1970, 5, 1, 0, 0, 0, 0);
      const date2 = new Date(1970, 5, 1, 0, 0, 0, 0);
      const fixture = service;
      const res = fixture.compareDate(date1, date2);

      expect(res).toEqual(0);
    }));

    it('should return -1 if first date < second date', inject([DateutilsService], (service: DateutilsService) => {
      const date1 = new Date(1968, 5, 1, 0, 0, 0, 0);
      const date2 = new Date(1970, 5, 1, 0, 0, 0, 0);
      const fixture = service;
      const res = fixture.compareDate(date1, date2);

      expect(res).toEqual(-1);
    }));

    it('should return 1 if first date > second date', inject([DateutilsService], (service: DateutilsService) => {
      const date1 = new Date(1971, 5, 1, 0, 0, 0, 0);
      const date2 = new Date(1970, 5, 1, 0, 0, 0, 0);
      const fixture = service;
      const res = fixture.compareDate(date1, date2);

      expect(res).toEqual(1);
    }));
  });

  describe('addDays', () => {
    it('should return the next day if given 1', inject([DateutilsService], (service: DateutilsService) => {
      const date1 = new Date(1970, 5, 1, 0, 0, 0, 0);
      const date2 = new Date(1970, 5, 2, 0, 0, 0, 0);
      const fixture = service;
      const res = fixture.addDays(date1, 1);

      expect(res).toEqual(date2);
    }));
  });
});
