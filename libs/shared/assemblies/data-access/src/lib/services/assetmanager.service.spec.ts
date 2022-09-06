import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { IAssetManager, Item, TopazItem } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;

    const assetManager: IAssetManager = {
      createAssembly() {},
      addItem(topazItem: TopazItem, metadata?: Map<string, string>) {},
      updateItem(itemId: string, metadata: Map<string, string>) {},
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
    const items: any[] = [
      {
        id: '1',
        name: 'Item description 1',
        count: 5,
        metadata: {},
      },
      {
        id: '2',
        name: 'Item description 2',
        count: 1,
        metadata: {},
      },
    ];
    spyOn(assetManagerConfig, 'getItems').and.returnValue(items);

    const result = [];
    assembliesService.getItems().subscribe((res) => result.push(res));
    expect(result.length > 0);
  });

  it('should add the item', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const spy = spyOn(assetManagerConfig, 'addItem').and.returnValue(Promise.resolve());

    const topazItem = {
      binaryUrl: 'binaryUrl',
      id: '121',
      name: 'name',
      owner: 'owner',
      creationDate: new Date().toDateString(),
    };
    const metadata: Map<string, any> = new Map();
    metadata.set('itemDescription', 'Item description 1');
    metadata.set('size', '1/2');
    metadata.set('base', 'Cnt');
    metadata.set('quantity', 5);
    metadata.set('price', 250);
    metadata.set('labor', 12);
    metadata.set('priceLaborUnit', 10);
    metadata.set('topazId', '121');

    assembliesService.addItem(topazItem, metadata);

    expect(spy).toHaveBeenCalledWith(topazItem, metadata);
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

    assembliesService.saveAssembly('name', 'folderPath', 'username', 'accessToken');
    expect(saveAssemblySpy).toHaveBeenCalled();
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

  describe('subscribeItemDeleted', () => {
    it('should call assetManager and subscribe to item deleted', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'subscribeItemDeleted');

      assembliesService.subscribeItemDeleted();

      expect(spy).toHaveBeenCalled();
    });

    // fit('should call assetManager and subscribe to item deleted', (done) => {
    //   const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    //   const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      
    //   spyOn(assetManagerConfig, 'subscribeItemDeleted').and.callFake((id) => {
    //     return '1';
    //   });

    //   assembliesService.subscribeItemDeleted();
    //   assembliesService.deletedItem$.subscribe((data)=> {
    //     expect(data).toEqual('1');
    //     done();
    //   })
      
    // });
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

});
