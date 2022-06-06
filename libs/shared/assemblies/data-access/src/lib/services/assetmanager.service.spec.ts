import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { of } from 'rxjs';
import { AssetManagerConfig } from '../config/asseetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssetManagerService } from './assetmanager.service';

describe('AssetManagerService', () => {
  beforeEach(() => {
    const config: AssembliesConfig = {} as any;
    const assetManager: IAssetManager = {
      configureAuth: (identityEnv: 'stg' | 'prod', accessToken: string, idToken: string, refreshToken?: string) => new Promise(() => true)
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

  describe('wrapper methods from AssetManager npm', () => {
    it('should configure the current AssetManager with the auth tokens ', () => {
      const assetManagerService: AssetManagerService = TestBed.inject(AssetManagerService);
      const assetManager: IAssetManager = TestBed.inject(AssetManagerConfig);
      const spy = spyOn(assetManager, 'configureAuth').and.returnValue(new Promise(() => true));
      const actual = assetManagerService.configAuth('accessToken', 'idToken');

      expect(spy).toHaveBeenCalled();
      expect(actual).toBeTruthy();
    });

  });
});
