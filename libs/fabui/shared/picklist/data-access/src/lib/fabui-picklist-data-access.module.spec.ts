import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { FabuiPickListDataAccessModule } from './fabui-picklist-data-access.module';
import { PickListDataAccessConfig } from './config/picklist.config';

describe('FabuiPickListDataAccessModule', () => {
	it('should provide config via forRoot', () => {
		const config = { corsaApiUrl: 'http://api.test' } as PickListDataAccessConfig;

		TestBed.configureTestingModule({
			imports: [
				StoreModule.forRoot({}, {}),
				EffectsModule.forRoot([]),
				FabuiPickListDataAccessModule.forRoot(config),
			],
		});

		const injected = TestBed.inject(PickListDataAccessConfig);
		expect(injected.corsaApiUrl).toBe('http://api.test');
	});
});
