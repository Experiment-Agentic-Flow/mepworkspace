import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { TagsService } from '../services/tags.service';
import * as TagsActions from './tags.actions';

@Injectable()
export class TagsEffects {
  private readonly actions$ = inject(Actions);
  private readonly tagsService = inject(TagsService);

  getTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.getTags),
      mergeMap(({ tagType, query, pageIndex, pageSize }) =>
        this.tagsService.getTags(tagType, query, pageIndex, pageSize).pipe(
          map((tags) => TagsActions.getTagsSuccess({ tags })),
          catchError((error) => of(TagsActions.getTagsFailure({ error })))
        )
      )
    )
  );

  constructor() {}
}
