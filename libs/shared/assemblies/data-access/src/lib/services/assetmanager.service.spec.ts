import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;
    const assetManager: IAssetManager = {
     
    } as IAssetManager;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssetManagerService, 
        { provide: AssembliesConfig, useFactory: () => config },
        { provide: AssetManagerConfig, useFactory: () => assetManager }
      ],
    });
  });

  it('should be created', () => {
    const assetManagerService: AssetManagerService = TestBed.inject(AssetManagerService);
    expect(assetManagerService).toBeTruthy();
  });
});
