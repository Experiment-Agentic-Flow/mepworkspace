import { formatDate } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { SearchResultService } from './search-result.service';

describe('SearchResultService', () => {
  let service: SearchResultService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    });
    service = TestBed.inject(SearchResultService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSearchTitle()', () => {
    it('should return string empty when search result is undefined or null', () => {
      expect(service.getSearchTitle(undefined)).toEqual('');
      expect(service.getSearchTitle(null)).toEqual('');
    });

    it('should return the name of search result', () => {
      const searchName = 'searchName';
      const searchResult = {
        name: searchName,
        startDate: undefined,
      };

      expect(service.getSearchTitle(searchResult)).toEqual(searchName);
    });

    it('should return formatted search result start date when the name is not set', () => {
      const startDate = '1/25/2022 13:25';
      const searchResult = {
        name: undefined,
        startDate,
      };

      const translocoService = TestBed.inject(TranslocoService);
      const getActiveLangSpy = spyOn(translocoService, 'getActiveLang').and.returnValue('en-US');

      const result = service.getSearchTitle(searchResult);
      const dateTimeUTC = new Date(startDate + 'Z');
      const expected = formatDate(dateTimeUTC, 'MM/dd/yyyy, HH:mm', 'en-US');

      expect(result).toEqual(expected);
      expect(getActiveLangSpy).toHaveBeenCalled();
    });

    it('should return string empty when name and start date are not populated', () => {
      expect(service.getSearchTitle({ name: undefined, startDate: undefined })).toEqual('');
    });
  });
});
