import { TestBed } from '@angular/core/testing';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';

describe('AssemblyTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = {
      contentProviders$: [],
    };

    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadDetails$', () => {
    describe('Content Provider Lookup', () => {
      it('should load details from the content provider that matches the content that was selected', () => {
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };

        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: (): any => {},
        };

        const getContentDetailsSpy = spyOn(expectedProvider, 'getContentDetails').and.returnValue(of({}));
        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.contentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.loadDetails$.subscribe();

        expect(getContentDetailsSpy).toHaveBeenCalledTimes(1);
      });

      it('should not call getContentDetails if no provider is found', () => {
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };

        const expectedProvider = {
          providerKey: 'other-provider',
          getContentDetails: (): any => {},
        };

        const getContentDetailsSpy = spyOn(expectedProvider, 'getContentDetails').and.returnValue(of({}));
        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.contentProviders$ = of([expectedProvider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.loadDetails$.subscribe();

        expect(getContentDetailsSpy).not.toHaveBeenCalled();
      });
    });

    describe('Dispatched Actions', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      const provider = {
        providerKey: 'test-catalog',
        getContentDetails: (): any => {},
      };

      it('should dispatch takeoffDetailsLoaded action with the item details', () => {
        const itemDetails = {
          catalog: 'test-catalog',
          catalogNumber: 'cat-no',
          itemDescription: 'desc',
          itemId: 'item-id-1',
          measureType: 'count',
          manufacturerName: 'manu',
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));
        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(AssemblyTakeoffEffects);

        const emits: any[] = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits).toEqual(
          jasmine.arrayContaining([
            SharedTakeoffAction.takeoffDetailsLoaded({
              takeoff: <any>{
                catalog: 'test-catalog',
                catalogNumber: 'cat-no',
                description: 'desc',
                itemId: 'item-id-1',
                measureType: 'count',
                manufacturer: 'manu',
              },
            }),
          ])
        );
      });
    });
  });
});
