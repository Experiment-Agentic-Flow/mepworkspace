import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';
import { of } from 'rxjs';
import { Web3DViewer } from '@technology/web3d';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;
    const assetManager: IAssetManager  = {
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
      getViewer(){
        return null;
      },
      fitGridToView(){

      },
       initWeb3d(){
        return  null;
      },
       init(){}
    } as any;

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

  it('should get the viewer', () => {
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);
    let web3DViewer:any ={};
    spyOn(assetManagerConfig, 'initWeb3d').and.returnValue(web3DViewer as any);

    let result;
    result = assembliesService.getViewer();
    expect(result).toEqual(web3DViewer);
  });

  it('should fit grid to view',fakeAsync(function (){
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

   const fitGridToViewSpy= spyOn(assetManagerConfig, 'fitGridToView').and.returnValue(Promise.resolve());

    let result;
    result = assembliesService.fitGridToView();
    expect(fitGridToViewSpy).toHaveBeenCalled();
  }));

  it('should init the service',fakeAsync(function (){
    const assembliesService: AssetManagerService = TestBed.inject(AssetManagerService);
    const assetManagerConfig = TestBed.inject(AssetManagerConfig);

   const initSpy = spyOn(assetManagerConfig, 'init').and.returnValue(Promise.resolve());

    let result;
    result = assembliesService.init();
    expect(initSpy).toHaveBeenCalled();
  }))

});
