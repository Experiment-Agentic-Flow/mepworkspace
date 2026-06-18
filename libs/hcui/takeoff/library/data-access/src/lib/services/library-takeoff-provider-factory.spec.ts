import { TestBed } from '@angular/core/testing';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LibraryTakeoffProviderFactory } from './library-takeoff-provider-factory';

describe('LibraryTakeoffProviderFactory', () => {
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let itemLibraryProvider: ItemLibraryContentProvider;
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    jest.resetAllMocks();

    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    itemLibraryProvider = MockService(ItemLibraryContentProvider);
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: of({ industry: Industry.Electrical } as Estimate),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffProviderFactory,
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryProvider },
        { provide: EstimatesFacade, useValue: estimatesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LibraryTakeoffProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('contentProviders$', () => {
    it('should emit TrimbleLibraryContentProvider and ItemLibraryContentProvider when estimate is selected', (done) => {
      const subject = TestBed.inject(LibraryTakeoffProviderFactory);

      let emittedProviders: ContentProvider[];
      subject.contentProviders$.subscribe((providers) => {
        emittedProviders = providers;
      });

      setTimeout(() => {
        expect(emittedProviders).toEqual([trimbleLibraryContentProvider, itemLibraryProvider]);
        done();
      }, 0);
    });

    it('should not emit when estimate is null or undefined', () => {
      const facade = TestBed.inject(EstimatesFacade);
      facade.selectedEstimate$ = of(null as any);

      const subject = TestBed.inject(LibraryTakeoffProviderFactory);

      let emitted = false;
      subject.contentProviders$.subscribe(() => {
        emitted = true;
      });

      expect(emitted).toBe(false);
    });
  });
});
