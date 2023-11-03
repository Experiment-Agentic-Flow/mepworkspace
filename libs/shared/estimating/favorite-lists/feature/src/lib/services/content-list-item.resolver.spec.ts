import { TestBed } from '@angular/core/testing';
import { FavoritesContentListItemResolver } from './content-list-item.resolver';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import * as cloneDeep from 'lodash/cloneDeep';

describe('FavoritesContentListItemResolver', () => {
  beforeEach(() => {
    const stateService = MockService(StateService);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FavoritesContentListItemResolver,
        {
          provide: StateService,
          useFactory: () => stateService,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject: FavoritesContentListItemResolver = TestBed.inject(FavoritesContentListItemResolver);
    expect(subject).toBeTruthy();
  });

  it('should have a feature scope defined', () => {
    const subject: FavoritesContentListItemResolver = TestBed.inject(FavoritesContentListItemResolver);
    expect(subject.scope).toEqual('Favorites');
  });

  describe('resolveItem', () => {
    it('should throw an error when the specified provider was not found', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of([]);
      const subject = TestBed.inject(FavoritesContentListItemResolver);

      // Act
      let error;
      subject.resolveItem('provider', 'item-id').subscribe(
        () => {},
        (err) => (error = err)
      );

      // Assert
      expect(error).toBeDefined();
    });

    it('should call the provider with the specified item Id', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      spyOn(provider, 'getContentDetails').and.returnValue(of({}));
      stateService.contentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesContentListItemResolver);

      // Act
      subject.resolveItem('provider', 'item-id').subscribe();

      // Assert
      expect(provider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should return the mapped list item', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: { propA: 'prop-a', propB: 'prop-b' },
      };
      spyOn(provider, 'getContentDetails').and.returnValue(of(cloneDeep(item)));
      stateService.contentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesContentListItemResolver);

      // Act
      let result;
      subject.resolveItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));


      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        sourceIdentifier: item.itemId,
        source: 'provider',
        itemProps: item.itemProps,
      });
    });
  });
});
