import { TestBed } from '@angular/core/testing';
import { contentSelected, takeoffDetailsLoaded } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject } from 'rxjs';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import { LibraryTakeoffEffects } from './library-takeoff.effects';

describe('LibraryTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockStateService;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    mockStateService = {
      contentProviders$: [],
    };

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffEffects,
        { provide: LibraryTakeoffDataAccessStateService, useFactory: () => mockStateService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadDetails$', () => {
    it('should call the provider getContentDetails() method and dispatch takeoffDetailsLoaded() action', () => {
      const takeoff = { catalog: 'test-catalog', itemId: 'item-id-1' };
      const provider = {
        contentSearchConfig: { providerKey: 'test-catalog' },
        getContentDetails: (): any => {},
      };
      const itemDetails = {
        catalog: 'test-catalog',
        catalogNumber: 'cat-no',
        itemDescription: 'desc',
        itemId: 'item-id-1',
        itemType: 'item-type',
        measureType: 'count',
        manufacturerName: 'manu',
      };
      const getContentDetailsSpy = spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

      mockStateService.contentProviders$ = of([provider]);
      actions$.next(contentSelected(takeoff));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.loadDetails$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(
        takeoffDetailsLoaded({
          takeoff: <any>{
            catalog: 'test-catalog',
            catalogNumber: 'cat-no',
            description: 'desc',
            itemId: 'item-id-1',
            itemType: 'item-type',
            measureType: 'count',
            manufacturer: 'manu',
          },
        })
      );

      expect(getContentDetailsSpy).toHaveBeenCalled();
    });
  });
});
