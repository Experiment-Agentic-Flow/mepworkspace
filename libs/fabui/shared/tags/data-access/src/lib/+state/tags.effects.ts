import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as TagsActions from './tags.actions';
import { TagsService } from '../services/tags.services';

@Injectable()
export class TagsEffects {
  private readonly actions$ = inject(Actions);
  private readonly tagsService = inject(TagsService);

  getTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.getTags),
      mergeMap(({ query, pageIndex, pageSize }) =>
        this.tagsService.getTags(query, pageIndex, pageSize).pipe(
          map((tags) =>
            TagsActions.getTagsSuccess({ tags })
          ),
          catchError((error) => of(TagsActions.getTagsFailure({ error })))
        )
      )
    )
  );

  constructor() {}
}
