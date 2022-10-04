import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { AssemblyItemData, IAssetManager, Item } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';
import { TopazItem } from '@hcworkspace/shared/assemblies/model';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;

    const assetManager: IAssetManager = {
      createAssembly() {},
      createLengthTypeItem(assemblyItemData: AssemblyItemData, accessToken: string) {},
      createCountTypeItem(assemblyItemData: AssemblyItemData, accessToken: string) {},
      deleteItem(itemId: string) {},
      getItems() {},
      getItem(id: string) {},
      getCurrentAssemblyFromInMemoryDB(assemblyName: string, userName: string) {},
      openAssembly(id: string, accessToken: string) {},
      saveAssembly(name: string, folderPath: string, userName: string, accessToken: string) {},
      clearInMemoryDatabase() {},
      initWeb3d() {},
      fitGridToView() {},
      subscribeItemDeleted(callback: (id: string) => void) {},
      subscribeItemInserted(callback: (assemblyItem: Item) => void) {},
      subscribeItemUpdated(callback: (assemblyItem: Item) => void) {},
      assemblyItemsUpdated(callback: (assemblyItemList: Item[]) => void) {},
      updateItemLength(id: string, length: number) {},
      updateItemCount(id: string, count: number) {},
    } as IAssetManager;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssetManagerService,
        { provide: AssembliesConfig, useFactory: () => config },
        { provide: AssetManagerConfig, useFactory: () => assetManager },
      ],
    });
  });

  it('should be created', () => {
    const assetManagerService: AssetManagerService = TestBed.inject(AssetManagerService);
    expect(assetManagerService).toBeTruthy();
  });

  it('should return the assembly items', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const items: Item[] = [
      {
        id: '1',
        assemblyItemData: {
          sourceId: '1',
          description: 'descr',
          size: '2',
          base: 'Count',
          measureType: 'Count',
          quantity: 3,
        },
      },
      {
        id: '2',
        assemblyItemData: {
          sourceId: '1',
          description: 'descr 2',
          size: '2',
          base: 'Count',
          measureType: 'Count',
          quantity: 3,
        },
      },
    ];
    spyOn(assetManagerConfig, 'getItems').and.returnValue(items);

    const result = [];
    assembliesService.getItems().subscribe((res) => result.push(res));
    expect(result.length > 0);
  });

  describe('addItem', () => {
    it('should add count type  item', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'createCountTypeItem').and.returnValue(Promise.resolve());

      const topazItem: TopazItem = {
        id: '121',
        itemDescription: 'name',
        size: '3',
        price: 3,
        labor: 2,
        priceLaborUnit: 1,
        measureType: 'Count',
      };
      const assemblyItemData: AssemblyItemData = {
        sourceId: '121',
        description: 'name',
        size: '3',
        base: 'Count',
        measureType: 'Count',
        quantity: 1,
      };
      assembliesService.addItem(topazItem, 'accessToken');

      expect(spy).toHaveBeenCalledWith(assemblyItemData, 'accessToken');
    });

    it('should add length type  item', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'createLengthTypeItem').and.returnValue(Promise.resolve());

      const topazItem: TopazItem = {
        id: '121',
        itemDescription: 'name',
        size: '3',
        price: 3,
        labor: 2,
        priceLaborUnit: 1,
        measureType: 'Length',
      };
      const assemblyItemData: AssemblyItemData = {
        sourceId: '121',
        description: 'name',
        size: '3',
        base: 'Count',
        measureType: 'Length',
        quantity: 1,
      };
      assembliesService.addItem(topazItem, 'accessToken');

      expect(spy).toHaveBeenCalledWith(assemblyItemData, 'accessToken');
    });
  });

  it('should return the assembly when getAssembly is called', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const assembly = { name: 'name', id: '11' };
    spyOn(assetManagerConfig, 'getCurrentAssemblyFromInMemoryDB').and.returnValue(assembly);

    const result = [];
    assembliesService.getAssembly('name').subscribe((res) => result.push(res));
    expect(result[0]).toEqual(assembly);
  });

  it('should create the assembly when createAssembly is called', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const createAssemblySpy = spyOn(assetManagerConfig, 'createAssembly').and.returnValue(Promise.resolve());

    assembliesService.createAssembly();
    expect(createAssemblySpy).toHaveBeenCalled();
  });

  it('should delete item in the assembly when deleteItem is called', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const deleteItemSpy = spyOn(assetManagerConfig, 'deleteItem').and.returnValue(Promise.resolve());

    assembliesService.deleteItem('id');
    expect(deleteItemSpy).toHaveBeenCalledWith('id');
  });

  it('should save assembly when saveAssembly is called', fakeAsync(function () {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

    const saveAssemblySpy = spyOn(assetManagerConfig, 'saveAssembly').and.returnValue(
      Promise.resolve({ id: '1' } as any)
    );

    assembliesService.saveAssembly('name', 'id', 'username', 'accessToken');
    expect(saveAssemblySpy).toHaveBeenCalledWith('name', 'id', 'username', 'accessToken');
  }));

  it('should open assembly when openAssembly is called', fakeAsync(function () {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

    const openAssemblySpy = spyOn(assetManagerConfig, 'openAssembly').and.returnValue(Promise.resolve());

    assembliesService.openAssembly('id', 'accessToken');
    expect(openAssemblySpy).toHaveBeenCalled();
  }));

  it('should get the viewer', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    let web3DViewer: any = {};
    spyOn(assetManagerConfig, 'initWeb3d').and.returnValue(web3DViewer as any);

    const result = assembliesService.getViewer();
    expect(result).toEqual(web3DViewer);
  });

  it('should fit grid to view', fakeAsync(function () {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

    const fitGridToViewSpy = spyOn(assetManagerConfig, 'fitGridToView').and.returnValue(Promise.resolve());

    assembliesService.fitGridToView();
    expect(fitGridToViewSpy).toHaveBeenCalled();
  }));

  describe('subscribeItemInserted', () => {
    it('should call assetManager and subscribe to item inserted', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'subscribeItemInserted');

      assembliesService.subscribeItemInserted();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('subscribeItemUpdated', () => {
    it('should call assetManager and subscribe to item updated', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'subscribeItemUpdated');

      assembliesService.subscribeItemUpdated();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('subscribeItemDeleted', () => {
    it('should call assetManager and subscribe to item deleted', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'subscribeItemDeleted');

      assembliesService.subscribeItemDeleted();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('clearInMemoryDatabase', () => {
    it('should call assetManager to clear in memory database', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'clearInMemoryDatabase');

      assembliesService.clearInMemoryDatabase();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateItem', () => {
    it('should call updateItemCount when measure type is Count', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spyUpdateItemCount = spyOn(assetManagerConfig, 'updateItemCount').and.returnValue(Promise.resolve());
      const spyUpdateItemLength = spyOn(assetManagerConfig, 'updateItemLength');

      assembliesService.updateItem('1', 'Count', 10);

      expect(spyUpdateItemCount).toHaveBeenCalledWith('1', 10);
      expect(spyUpdateItemLength).not.toHaveBeenCalled();
    });

    it('should call spyUpdateItemLength when measure type is Length', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spyUpdateItemCount = spyOn(assetManagerConfig, 'updateItemCount').and.returnValue(Promise.resolve());
      const spyUpdateItemLength = spyOn(assetManagerConfig, 'updateItemLength');

      assembliesService.updateItem('1', 'Length', 10);

      expect(spyUpdateItemLength).toHaveBeenCalledWith('1', 10);
      expect(spyUpdateItemCount).not.toHaveBeenCalled();
    });
  });
});
