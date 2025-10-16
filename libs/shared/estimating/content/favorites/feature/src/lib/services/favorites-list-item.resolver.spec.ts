import { TestBed } from '@angular/core/testing';
import { FavoritesListItemResolver } from './favorites-list-item.resolver';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { cloneDeep } from 'lodash';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';

describe('FavoritesListItemResolver', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const stateService = MockService(StateService);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FavoritesListItemResolver,
        {
          provide: StateService,
          useFactory: () => stateService,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(FavoritesListItemResolver);
    expect(subject).toBeTruthy();
  });

  it('should have a feature scope defined', () => {
    const subject = TestBed.inject(FavoritesListItemResolver);
    expect(subject.scope).toEqual('Estimating:Favorites');
  });

  describe('resolveSearchItem', () => {
    it('should throw an error when the specified provider was not found', () => {
      const stateService = TestBed.inject(StateService);
      stateService.componentProviders$ = of([]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let error;
      subject.resolveSearchItem('provider', 'item-id').subscribe(
        () => {},
        (err) => (error = err)
      );

      // Assert
      expect(error).toBeDefined();
    });

    it('should call the provider with the specified item Id', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of({}));
      stateService.componentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      subject.resolveSearchItem('provider', 'item-id').subscribe();

      // Assert
      expect(provider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should return a mapped list item with props', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: {
          catalogNumber: 'catalog-no',
          size: 'size',
          itemType: 'item-type',
          manufacturerName: 'manufacturer',
          material: 'material',
          color: 'color',
          finish: 'finish',
          installationType: 'installation-type',
        },
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      stateService.componentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        itemProps: {
          catalogNumber: 'catalog-no',
          installationType: 'installation-type',
          material: 'material',
          color: 'color',
          finish: 'finish',
          itemType: 'item-type',
          manufacturerName: 'manufacturer',
          size: 'size',
        },
        source: provider.providerKey,
        sourceIdentifier: item.itemId,
      });
    });

    it('should return the mapped list item when no props exist', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: undefined,
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      stateService.componentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        itemProps: {
          catalogNumber: undefined,
          size: undefined,
          itemType: undefined,
          manufacturerName: undefined,
        },
        source: provider.providerKey,
        sourceIdentifier: item.itemId,
      });
    });

    it('should return a null when no item was found', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: 'provider', getContentDetails: () => of(null) } as any;

      stateService.componentProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(null);
    });

    it('should return a null when no assembly was found', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => of(null) } as any;

      stateService.assemblyProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject
        .resolveSearchItem(TOPAZ_ASSEMBLIES_PROVIDER_KEY, 'item-id')
        .subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(null);
    });

    it('should return a mapped list item with props for assemblies', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: { itemType: 'item-type' },
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      stateService.assemblyProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject
        .resolveSearchItem(TOPAZ_ASSEMBLIES_PROVIDER_KEY, 'item-id')
        .subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        itemProps: { itemType: item.itemProps.itemType },
        source: provider.providerKey,
        sourceIdentifier: item.itemId,
      });
    });

    it('should return a mapped list item with props for workbench assemblies', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: { itemType: 'item-type' },
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      stateService.assemblyProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject
        .resolveSearchItem(WORKBENCH_ASSEMBLIES_PROVIDER_KEY, 'item-id')
        .subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        itemProps: { itemType: item.itemProps.itemType },
        source: provider.providerKey,
        sourceIdentifier: item.itemId,
      });
    });

    it('should item type as undefined when return assembly details return empty item props', () => {
      const stateService = TestBed.inject(StateService);
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      stateService.assemblyProviders$ = of([provider]);
      const subject = TestBed.inject(FavoritesListItemResolver);

      // Act
      let result;
      subject
        .resolveSearchItem(TOPAZ_ASSEMBLIES_PROVIDER_KEY, 'item-id')
        .subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual({
        description: item.itemDescription,
        itemProps: { itemType: undefined },
        source: provider.providerKey,
        sourceIdentifier: item.itemId,
      });
    });
  });
});
