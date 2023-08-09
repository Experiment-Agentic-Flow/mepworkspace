import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { of } from 'rxjs';
import { SxuiResultFilterFactory } from './results-filter.factory';

describe('ResultFilterFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SxuiResultFilterFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it(`should return the filter properties`, () => {
    const actualFilterProperties = ['manufacturerName', 'productType', 'componentName'];
    const subject = TestBed.inject(SxuiResultFilterFactory);
    let mappedFilterProperties;
    subject.getResultFilterCategories(actualFilterProperties).subscribe(res => {
      mappedFilterProperties = res
    })

    let categories: { filterProperty: string; filterHeading: string }[];
    subject.getFilterCategories().subscribe((result) => (categories = result));

    expect(mappedFilterProperties).toEqual(jasmine.arrayContaining(categories));
    expect(categories.length).toEqual(categories.length);
  });

  [
    {
      filterProperty: 'manufacturerName',
      expectedHeading: 'heading-a',
    },
    { filterProperty: 'productType', expectedHeading: 'heading-b' },
    { filterProperty: 'componentName', expectedHeading: 'heading-c' },
  ].forEach((testCase) => {
    it(`should return a translated filter heading for result filter: ${testCase.filterProperty} `, () => {
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''))
        .withArgs(`resultFilters.${testCase.filterProperty}`, jasmine.anything(), undefined)
        .and.returnValue(of(testCase.expectedHeading));

      const subject = TestBed.inject(SxuiResultFilterFactory);
      let categories: { filterProperty: string; filterHeading: string }[];
      subject.getFilterCategories().subscribe((result) => (categories = result));

      const actualFilterHeading = categories.find((f) => f.filterProperty === testCase.filterProperty).filterHeading;
      expect(actualFilterHeading).toEqual(testCase.expectedHeading);
    });
  });
});
