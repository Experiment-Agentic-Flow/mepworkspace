import { FavoritesListItemResolver } from './favorites-list-item.resolver';
import { TestBed } from '@angular/core/testing';
import { Component, Assembly, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { cloneDeep } from 'lodash';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { FAVORITE_LIST_ASSEMBLY_PROVIDERS, FAVORITE_LIST_COMPONENT_PROVIDERS } from '../tokens/token';

describe('FavoritesListItemResolver', () => {
  let resolver: FavoritesListItemResolver;
  let mockAssemblyProviders: ContentProvider<Assembly>[];
  let mockComponentProviders: ContentProvider<Component>[];

  const configureTestBed = (
    assemblyProviders: ContentProvider<Assembly>[] = [],
    componentProviders: ContentProvider<Component>[] = []
  ) => {
    mockAssemblyProviders = assemblyProviders;
    mockComponentProviders = componentProviders;

    TestBed.configureTestingModule({
      providers: [
        FavoritesListItemResolver,
        {
          provide: FAVORITE_LIST_ASSEMBLY_PROVIDERS,
          useValue: of(mockAssemblyProviders),
        },
        {
          provide: FAVORITE_LIST_COMPONENT_PROVIDERS,
          useValue: of(mockComponentProviders),
        },
      ],
    });

    resolver = TestBed.inject(FavoritesListItemResolver);
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    configureTestBed();
    expect(resolver).toBeTruthy();
  });

  it('should have a feature scope defined', () => {
    configureTestBed();
    expect(resolver.scope).toEqual('Estimating:Favorites');
  });

  describe('resolveSearchItem', () => {
    it('should throw an error when the specified provider was not found', () => {
       configureTestBed([], []);

      // Act
      let error: any;
      resolver.resolveSearchItem('provider', 'item-id').subscribe({
        error: (err) => (error = err),
      });

      // Assert
      expect(error).toBeDefined();
    });

    it('should call the provider with the specified item Id', () => {
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of({}));
      configureTestBed([], [provider]);

      // Act
      resolver.resolveSearchItem('provider', 'item-id').subscribe();

      // Assert
      expect(provider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should return a mapped list item with props', () => {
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
      configureTestBed([], [provider]);

      // Act
      let result;
      resolver.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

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
      const provider = { providerKey: 'provider', getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: undefined,
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      configureTestBed([], [provider]);

      // Act
      let result;
      resolver.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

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
      const provider = { providerKey: 'provider', getContentDetails: () => of(null) } as any;
      configureTestBed([], [provider]);

      // Act
      let result;
      resolver.resolveSearchItem('provider', 'item-id').subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(null);
    });

    it('should return a null when no assembly was found', () => {
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => of(null) } as any;

      configureTestBed([provider], []);

      // Act
      let result;
      resolver
        .resolveSearchItem(TOPAZ_ASSEMBLIES_PROVIDER_KEY, 'item-id')
        .subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(null);
    });

    it('should return a mapped list item with props for assemblies', () => {
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: { itemType: 'item-type' },
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      configureTestBed([provider], []);

      // Act
      let result;
      resolver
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
      const provider = { providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
        itemProps: { itemType: 'item-type' },
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      configureTestBed([provider], []);

      // Act
      let result;
      resolver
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
      const provider = { providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY, getContentDetails: () => {} } as any;
      const item = {
        itemDescription: 'description',
        itemId: 'item-id',
      };
      jest.spyOn(provider, 'getContentDetails').mockReturnValue(of(cloneDeep(item)));
      configureTestBed([provider], []);

      // Act
      let result;
      resolver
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
