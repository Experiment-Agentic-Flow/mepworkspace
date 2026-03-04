import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { SpecializedTakeoffSearchConfigFactoryService } from './specialized-takeoff-search-config-factory.service';

describe('SpecializedTakeoffSearchConfigFactoryService ', () => {
	beforeEach(() => {
		const workbenchAssembliesApi = {
			getSpecializedAssembliesSearchConfig: () => of(<any>{}),
		};

		TestBed.configureTestingModule({
			imports: [
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: {
						availableLangs: ['en'],
						defaultLang: 'en',
					},
				}),
			],
			providers: [
				SpecializedTakeoffSearchConfigFactoryService,
				{ provide: WorkbenchAssembliesApi, useFactory: () => workbenchAssembliesApi },
			],
		});
	});

	describe('searchProviderConfigs$', () => {
		it('should return workbenchAssembliesSearchConfig assemblies content provider', () => {
			const workbenchAssembliesSearchConfig = {
				providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
			} as ContentSearchProviderConfig;
			const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
			jest.spyOn(workbenchAssembliesApi, 'getSpecializedAssembliesSearchConfig')
				.mockReturnValue(of(workbenchAssembliesSearchConfig));

			const subject = TestBed.inject(SpecializedTakeoffSearchConfigFactoryService);
			const emits = [];

			subject.getSpecializedSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

			expect(emits[0]).toEqual([workbenchAssembliesSearchConfig]);
		});
	});
});
