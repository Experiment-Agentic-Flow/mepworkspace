import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';
import { of } from 'rxjs';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;
    const assetManager: IAssetManager = {
      addItem() {
        return '';
      },
      getAssembly() {},
      getItems() {
        return [];
      },
      updateAssemblyName() {},
      updateItem() {},
      getItem() {
        return null;
      },
      deleteItem() {},
      clearInMemoryDatabase() {},
      createAssembly() {
        return of(true);
      },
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
    spyOn(assetManagerConfig, 'addItem').and.returnValue('id');

    const result = [];
    const topazItem = { binaryUrl: 'binaryUrl', id: '121', name: 'name', owner: 'owner', creationDate: new Date() };
    const item = {
      itemDescription: 'Item description 1',
      id: '123',
      size: '1/2',
      base: 'Cnt',
      quantity: 5,
      price: 250,
      labor: 12,
      priceLaborUnit: 10,
    };
    const metadata: Map<string, any> = new Map();
    metadata.set('itemDescription', 'Item description 1');
    metadata.set('size', '1/2');
    metadata.set('base', 'Cnt');
    metadata.set('quantity', 5);
    metadata.set('price', 250);
    metadata.set('labor', 12);
    metadata.set('priceLaborUnit', 10);

    assembliesService.addItem(topazItem, item, metadata).subscribe((res) => result.push(res));
    expect(result[0]).toEqual(item);
  });

  it('should return the assembly', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    const assembly = { name: 'name', id: '11' };
    spyOn(assetManagerConfig, 'getAssembly').and.returnValue(assembly);

    const result = [];
    assembliesService.getAssembly('name').subscribe((res) => result.push(res));
    expect(result[0]).toEqual(assembly);
  });
});
