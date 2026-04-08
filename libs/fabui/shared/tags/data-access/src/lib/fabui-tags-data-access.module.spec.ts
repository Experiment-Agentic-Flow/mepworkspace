import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { FabuiTagsDataAccessModule } from './fabui-tags-data-access.module';
import { TagsDataAccessConfig } from './config/tags.config';

describe('FabuiTagsDataAccessModule', () => {
	it('should provide config via forRoot', () => {
		const config = { corsaApiUrl: 'http://api.test' } as TagsDataAccessConfig;

		TestBed.configureTestingModule({
			imports: [
				StoreModule.forRoot({}, {}),
				EffectsModule.forRoot([]),
				FabuiTagsDataAccessModule.forRoot(config),
			],
		});

		const injected = TestBed.inject(TagsDataAccessConfig);
		expect(injected.corsaApiUrl).toBe('http://api.test');
	});
});
