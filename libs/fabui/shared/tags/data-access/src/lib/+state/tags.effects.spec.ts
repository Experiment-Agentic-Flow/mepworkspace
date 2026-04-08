import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';

import * as TagsActions from './tags.actions';
import { TagsEffects } from './tags.effects';
import { TagsService } from '../services/tags.services';

describe('TagsEffects', () => {
	let actions$: Observable<any>;
	let effects: TagsEffects;
	let tagsService: jest.Mocked<TagsService>;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				TagsEffects,
				provideMockActions(() => actions$),
				provideMockStore(),
				{
					provide: TagsService,
					useValue: {
						getTags: jest.fn(),
					},
				},
			],
		});

		effects = TestBed.inject(TagsEffects);
		tagsService = TestBed.inject(TagsService) as jest.Mocked<TagsService>;
	});

	it('should dispatch getTagsSuccess on success', (done) => {
		const tags = ['bolt'];
		tagsService.getTags.mockReturnValue(of(tags));
		actions$ = of(TagsActions.getTags({ query: 'bolt', pageIndex: 0, pageSize: 10 }));

		effects.getTags$.subscribe((action) => {
			expect(action).toEqual(TagsActions.getTagsSuccess({ tags }));
			expect(tagsService.getTags).toHaveBeenCalledWith('bolt', 0, 10);
			done();
		});
	});

	it('should dispatch getTagsFailure on error', (done) => {
		const error = new Error('boom');
		tagsService.getTags.mockReturnValue(throwError(() => error));
		actions$ = of(TagsActions.getTags({ query: 'pipe' }));

		effects.getTags$.subscribe((action) => {
			expect(action).toEqual(TagsActions.getTagsFailure({ error }));
			expect(tagsService.getTags).toHaveBeenCalledWith('pipe', undefined, undefined);
			done();
		});
	});
});
