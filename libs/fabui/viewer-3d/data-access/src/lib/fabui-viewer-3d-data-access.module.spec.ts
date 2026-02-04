import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { Viewer3DFacade } from './+state/viewer-3d.facade';
import { Viewer3DDataAccessConfig } from './config/viewer-3d.config';
import { FabuiViewer3DDataAccessModule } from './fabui-viewer-3d-data-access.module';

describe('FabuiViewer3DDataAccessModule', () => {
	it('should provide Viewer3DFacade when module is imported', () => {
		const config = { apiUrl: '/api' } as Viewer3DDataAccessConfig;
		TestBed.configureTestingModule({
			imports: [
				StoreModule.forRoot({}),
				EffectsModule.forRoot([]),
				TranslocoTestingModule.forRoot({
					langs: { 'en-US': {} },
					translocoConfig: {
						availableLangs: ['en-US'],
						defaultLang: 'en-US',
					},
				}),
			],
		});

		expect(TestBed.inject(Viewer3DFacade)).toBeTruthy();
	});

	it('should expose forRoot configuration', () => {
		const config = { apiUrl: '/api' } as Viewer3DDataAccessConfig;
		const result = FabuiViewer3DDataAccessModule.forRoot(config);

		expect(result.ngModule).toBe(FabuiViewer3DDataAccessModule);
		expect(result.providers).toEqual([{ provide: Viewer3DDataAccessConfig, useValue: config }]);
	});
});



