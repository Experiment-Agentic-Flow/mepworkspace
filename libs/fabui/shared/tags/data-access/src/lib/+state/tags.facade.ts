import { inject, Injectable } from '@angular/core';
import { Tag, TagQueryParams, TagType } from '@hcworkspace/fabui/shared/tags/models';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TagsActions from './tags.actions';
import { tagsQuery } from './tags.selectors';

@Injectable({ providedIn: 'root' })
export class TagsFacade {
  public readonly tags$: Observable<Tag[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  private readonly store = inject(Store);

  constructor() {
    this.tags$ = this.store.pipe(select(tagsQuery.getTags));
    this.loading$ = this.store.pipe(select(tagsQuery.getLoading));
    this.error$ = this.store.pipe(select(tagsQuery.getError));
  }

  public getTags(params: TagQueryParams = { tagType: TagType.Project }): void {
    this.store.dispatch(TagsActions.getTags(params));
  }
}
