import { HTTP_INTERCEPTORS, provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';

import { Viewer3DDataAccessConfig } from './config/viewer-3d.config';
import { FabuiViewer3DDataAccessModule } from './fabui-viewer-3d-data-access.module';
import { PartSearchGetToPostInterceptor } from './services/part-search-get-to-post.interceptor';

describe('FabuiViewer3DDataAccessModule', () => {
  describe('forRoot', () => {
    it('should return the correct ngModule reference', () => {
      // Arrange
      const config = new Viewer3DDataAccessConfig();

      // Act
      const result = FabuiViewer3DDataAccessModule.forRoot(config);

      // Assert
      expect(result.ngModule).toBe(FabuiViewer3DDataAccessModule);
    });

    it('should return providers with Viewer3DDataAccessConfig bound to the supplied config', () => {
      // Arrange
      const config = new Viewer3DDataAccessConfig();
      config.corsaApiUrl = 'https://example.test/api';

      // Act
      const result = FabuiViewer3DDataAccessModule.forRoot(config);

      // Assert
      expect(result.providers).toEqual([{ provide: Viewer3DDataAccessConfig, useValue: config }]);
    });
  });

  describe('when imported via forRoot', () => {
    it('should make Viewer3DDataAccessConfig injectable with the supplied value', () => {
      // Arrange
      const config = new Viewer3DDataAccessConfig();
      config.corsaApiUrl = 'https://example.test/api';

      TestBed.configureTestingModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), FabuiViewer3DDataAccessModule.forRoot(config)],
        providers: [provideHttpClient()],
      });

      // Act
      const injected = TestBed.inject(Viewer3DDataAccessConfig);

      // Assert
      expect(injected).toBe(config);
    });

    it('should register PartSearchGetToPostInterceptor as an HTTP_INTERCEPTORS multi-provider', () => {
      // Arrange
      const config = new Viewer3DDataAccessConfig();

      TestBed.configureTestingModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), FabuiViewer3DDataAccessModule.forRoot(config)],
        providers: [provideHttpClient()],
      });

      // Act
      const interceptors = TestBed.inject(HTTP_INTERCEPTORS);

      // Assert
      expect(interceptors.some((i) => i instanceof PartSearchGetToPostInterceptor)).toBe(true);
    });
  });
});
