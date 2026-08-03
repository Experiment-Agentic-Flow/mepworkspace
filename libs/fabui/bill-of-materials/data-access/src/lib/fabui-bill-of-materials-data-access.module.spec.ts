import { HTTP_INTERCEPTORS, provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';

import { BillOfMaterialsDataAccessConfig } from './config/bill-of-materials.config';
import { FabuiBillOfMaterialsDataAccessModule } from './fabui-bill-of-materials-data-access.module';
import { PartSearchGetToPostInterceptor } from './services/part-search-get-to-post.interceptor';

describe('FabuiBillOfMaterialsDataAccessModule', () => {
  describe('forRoot', () => {
    it('should return the correct ngModule reference', () => {
      // Arrange
      const config = new BillOfMaterialsDataAccessConfig();

      // Act
      const result = FabuiBillOfMaterialsDataAccessModule.forRoot(config);

      // Assert
      expect(result.ngModule).toBe(FabuiBillOfMaterialsDataAccessModule);
    });

    it('should return providers with BillOfMaterialsDataAccessConfig bound to the supplied config', () => {
      // Arrange
      const config = new BillOfMaterialsDataAccessConfig();
      config.corsaApiUrl = 'https://example.test/api';

      // Act
      const result = FabuiBillOfMaterialsDataAccessModule.forRoot(config);

      // Assert
      expect(result.providers).toEqual([{ provide: BillOfMaterialsDataAccessConfig, useValue: config }]);
    });
  });

  describe('when imported via forRoot', () => {
    it('should make BillOfMaterialsDataAccessConfig injectable with the supplied value', () => {
      // Arrange
      const config = new BillOfMaterialsDataAccessConfig();
      config.corsaApiUrl = 'https://example.test/api';

      TestBed.configureTestingModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          FabuiBillOfMaterialsDataAccessModule.forRoot(config),
        ],
        providers: [provideHttpClient()],
      });

      // Act
      const injected = TestBed.inject(BillOfMaterialsDataAccessConfig);

      // Assert
      expect(injected).toBe(config);
    });

    it('should register PartSearchGetToPostInterceptor as an HTTP_INTERCEPTORS multi-provider', () => {
      // Arrange
      const config = new BillOfMaterialsDataAccessConfig();

      TestBed.configureTestingModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          FabuiBillOfMaterialsDataAccessModule.forRoot(config),
        ],
        providers: [provideHttpClient()],
      });

      // Act
      const interceptors = TestBed.inject(HTTP_INTERCEPTORS);

      // Assert
      expect(interceptors.some((i) => i instanceof PartSearchGetToPostInterceptor)).toBe(true);
    });
  });
});
