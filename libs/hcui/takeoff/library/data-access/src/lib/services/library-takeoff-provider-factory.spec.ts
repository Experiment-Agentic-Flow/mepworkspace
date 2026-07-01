import { TestBed } from '@angular/core/testing';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LibraryTakeoffProviderFactory } from './library-takeoff-provider-factory';

describe('LibraryTakeoffProviderFactory', () => {
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let itemLibraryProvider: ItemLibraryContentProvider;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    jest.resetAllMocks();

    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    itemLibraryProvider = MockService(ItemLibraryContentProvider);
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of({ industry: Industry.Electrical } as Estimate),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffProviderFactory,
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryProvider },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LibraryTakeoffProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('libraryTakeoffProviders$', () => {
    it('should emit TrimbleLibraryContentProvider and ItemLibraryContentProvider when estimate is selected', (done) => {
      const subject = TestBed.inject(LibraryTakeoffProviderFactory);

      subject.libraryTakeoffProviders$.subscribe((providers: ContentProvider[]) => {
        expect(providers).toEqual([trimbleLibraryContentProvider, itemLibraryProvider]);
        done();
      });
    });

    it('should not emit when estimate is null or undefined', () => {
      const api = TestBed.inject(EstimatesApi);
      api.selectedEstimate$ = of(null as any);

      const subject = TestBed.inject(LibraryTakeoffProviderFactory);
      let emitted = false;
      subject.libraryTakeoffProviders$.subscribe(() => {
        emitted = true;
      });

      expect(emitted).toBe(false);
    });
  });
});
