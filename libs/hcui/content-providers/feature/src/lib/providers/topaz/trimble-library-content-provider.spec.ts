import { TestBed } from '@angular/core/testing';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { TopazComponentContentProvider } from './topaz-component-content-provider';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleLibraryContentProvider } from './trimble-library-content-provider';

describe('TrimbleLibraryContentProvider', () => {
  let topazComponentProvider: TopazComponentContentProvider;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;
  let estimateApi: EstimatesApi;

  beforeEach(() => {
    topazComponentProvider = MockService(TopazComponentContentProvider, {
      getContentDetails() {
        return EMPTY;
      },
    });

    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      updateContentItemsWithCustomProperties(contentItems, laborUnits) {
        return Promise.resolve(
          contentItems.map((item) => ({
            ...item,
          }))
        );
      },
    });

    estimateApi = MockService(EstimatesApi);
    spyOnAllFunctions(estimateApi);
    estimateApi.laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibraryContentProvider,
        { provide: TopazComponentContentProvider, useValue: topazComponentProvider },
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
        { provide: EstimatesApi, useValue: estimateApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TrimbleLibraryContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Details', () => {
    it('should call getContentDetails', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);

      const contentItem = { itemId: 'id-1' } as ContentItem;

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));

      subject.getContentDetails('id-1').subscribe(() => {
        expect(topazComponentProvider.getContentDetails).toHaveBeenCalledWith('id-1');
        done();
      });
    });

    it('should call update content items with custom properties from trimble content explorer api', (done) => {
      const subject = TestBed.inject(TrimbleLibraryContentProvider);
      (estimateApi.laborUnits$ as BehaviorSubject<LaborUnits>).next(LaborUnits.NECADifficult);
      const contentItem = { itemId: 'id-1' } as ContentItem;

      spyOn(topazComponentProvider, 'getContentDetails').and.returnValue(of(contentItem));

      spyOn(trimbleContentExplorerHelperService, 'updateContentItemsWithCustomProperties').and.returnValue(
        Promise.resolve([])
      );

      subject.getContentDetails('id-1').subscribe(() => {
        expect(trimbleContentExplorerHelperService.updateContentItemsWithCustomProperties).toHaveBeenCalledOnceWith(
          [contentItem],
          LaborUnits.NECADifficult
        );
        done();
      });
    });
  });
});
