import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { CalculationBaseType, MeasureType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Web3DViewer } from '@technology/web3d';
import { AssemblyItemData, IAssetManager, Item, AssetData, FileViewModel } from '@trimble-creator/assembly';

import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssetManagerService } from './assetmanager.service';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;
    const assetManager: IAssetManager = {
      createAssembly: function (): Promise<void> {
        return;
      },
      createLengthTypeItem: function (assemblyItemData: AssemblyItemData, accessToken: string): Promise<void> {
        return;
      },
      createCountTypeItem: function (assemblyItemData: AssemblyItemData, accessToken: string): Promise<void> {
        return;
      },
      deleteItem: function (itemId: string): Promise<void> {
        return;
      },
      getItems: function (): Item[] {
        return;
      },
      getItem: function (id: string): Item {
        return;
      },
      getCurrentAssemblyFromInMemoryDB: function (assemblyName: string, userName: string) {
        return;
      },
      openAssembly: function (id: string, accessToken: string): Promise<void> {
        return;
      },
      saveAssembly: function (assetData: AssetData, accessToken: string): Promise<FileViewModel> {
        return;
      },
      clearInMemoryDatabase: function (): void {
        return;
      },
      initWeb3d: function (): Web3DViewer {
        return;
      },
      fitGridToView: function (): Promise<void> {
        return;
      },
      assemblyItemsUpdated: function (callback: (assemblyItemList: Item[]) => void): void {
        return;
      },
      updateItemLength: function (id: string, length: number): void {
        return;
      },
      updateItemCount: function (id: string, count: number): Promise<void> {
        return;
      },
      assemblySaved$: undefined,
    };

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
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      const assemblyItemData: AssemblyItemData = {
        sourceId: '121',
        description: 'name',
        size: '3',
        base: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
      };
      assembliesService.addItem(topazItem, 'accessToken');

      expect(spy).toHaveBeenCalledWith(assemblyItemData, 'accessToken');
    });

    it('should add length type item', () => {
      const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManagerConfig, 'createLengthTypeItem').and.returnValue(Promise.resolve());

      const topazItem: TopazItem = {
        id: '121',
        itemDescription: 'name',
        size: '3',
        price: 3,
        labor: 2,
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Length,
        hasMateria3DImage: true,
      };
      const assemblyItemData: AssemblyItemData = {
        sourceId: '121',
        description: 'name',
        size: '3',
        base: CalculationBaseType.Count,
        measureType:MeasureType.Length,
        quantity: 1,
      };
      assembliesService.addItem(topazItem, 'accessToken');

      expect(spy).toHaveBeenCalledWith(assemblyItemData, 'accessToken');
    });
  });

  it('should call create the assembly and subscribe to assemblyItemsUpdated when createAssembly is called', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const createAssemblySpy = spyOn(assetManagerConfig, 'createAssembly').and.returnValue(Promise.resolve());
    const assemblyItemsUpdatedSpy = spyOn(assetManagerConfig, 'assemblyItemsUpdated');

    assembliesService.createAssembly();

    expect(createAssemblySpy).toHaveBeenCalled();
    expect(assemblyItemsUpdatedSpy).toHaveBeenCalled();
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

    assembliesService.saveAssembly('name', 'id', 'userName', 'accessToken', 'fileName');
    const assemblyData: AssetData = {
      assetName: 'name',
      parentFolderId: 'id',
      fileName: 'fileName',
    };
    expect(saveAssemblySpy).toHaveBeenCalledWith(assemblyData, 'accessToken');
  }));

  it('should call open assembly and subscribe to assemblyItemsUpdated when openAssembly is called', fakeAsync(function () {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

    const openAssemblySpy = spyOn(assetManagerConfig, 'openAssembly').and.returnValue(Promise.resolve());
    const assemblyItemsUpdatedSpy = spyOn(assetManagerConfig, 'assemblyItemsUpdated');

    assembliesService.openAssembly('id', 'accessToken');

    expect(openAssemblySpy).toHaveBeenCalled();
    expect(assemblyItemsUpdatedSpy).toHaveBeenCalled();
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
      const spyUpdateItemCount = spyOn(assetManagerConfig, 'updateItemCount');
      const spyUpdateItemLength = spyOn(assetManagerConfig, 'updateItemLength');

      assembliesService.updateItem('1', MeasureType.Count, 10);

      expect(spyUpdateItemCount).toHaveBeenCalledWith('1', 10);
      expect(spyUpdateItemLength).not.toHaveBeenCalled();
    });

    it('should call spyUpdateItemLength when measure type is Length', () => {
      const assetManagerService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManagerConfig = TestBed.inject(AssetManagerConfig);
      const spyUpdateItemCount = spyOn(assetManagerConfig, 'updateItemCount');
      const spyUpdateItemLength = spyOn(assetManagerConfig, 'updateItemLength');

      assetManagerService.updateItem('1', MeasureType.Length, 10);

      expect(spyUpdateItemLength).toHaveBeenCalledWith('1', 10);
      expect(spyUpdateItemCount).not.toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('should clear the list of items', (done) => {
      const assetManagerService: AssetManagerService = TestBed.inject(AssetManagerService);
      assetManagerService.reset();
      assetManagerService.updatedItems$.subscribe((item) => {
        expect(item).toEqual([]);
        done();
      });
    });
  });
});
