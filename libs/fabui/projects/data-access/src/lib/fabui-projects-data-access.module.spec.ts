import { BrowserModule } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

import { ProjectsFacade } from './+state/projects.facade';
import { ProjectsDataAccessConfig } from './config/projects.config';
import { FabuiProjectsDataAccessModule } from './fabui-projects-data-access.module';

describe('FabuiProjectsDataAccessModule', () => {
	it('should provide ProjectsFacade when module is imported', () => {
		const config = { apiBaseUrl: '/api' } as ProjectsDataAccessConfig;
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
				FabuiProjectsDataAccessModule.forRoot(config),
			],
			providers: [
				{ provide: ENVIRONMENT_TYPE, useValue: 'dev' },
				{ provide: ENVIRONMENT_REGION, useValue: 'NA' },
			],
		}).overrideModule(FabuiProjectsDataAccessModule, {
			remove: {
				imports: [
					// BrowserModule is already provided by the Angular testing platform.
					// Importing it again causes "BrowserModule has already been loaded" errors.
					BrowserModule,
				],
			},
			add: {
				imports: [HttpClientTestingModule],
			},
		});

		expect(TestBed.inject(ProjectsFacade)).toBeTruthy();
	});

	it('should expose forRoot configuration', () => {
		const config = { apiBaseUrl: '/api' } as ProjectsDataAccessConfig;
		const result = FabuiProjectsDataAccessModule.forRoot(config);

		expect(result.ngModule).toBe(FabuiProjectsDataAccessModule);
		expect(result.providers).toEqual([{ provide: ProjectsDataAccessConfig, useValue: config }]);
	});
});
