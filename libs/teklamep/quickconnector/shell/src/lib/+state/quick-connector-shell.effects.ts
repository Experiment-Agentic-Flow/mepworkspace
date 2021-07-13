/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { map, switchMap, catchError, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import * as _ from 'lodash';
import { of } from 'rxjs';

import * as actions from '../+state/quick-connector-shell.actions';
import { SolutionService } from '../solution-service/solution-service.service';
import { MsdsService } from '../msds-service/msds.service';
import { Entity } from '../util/element-model';

@Injectable()
export class QCEffects {
  stringEmpty = '';
  stringWhiteSpace = ' ';
  catalogArticleKey = 'catalogArticle';

  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly solutionService: SolutionService,
    private readonly msdsService: MsdsService,
  ) {}

  loadSolutions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSolutions),
      switchMap(() => {
        return this.solutionService.getSolutions().pipe(
          map(solutions => actions.loadSuccess({ solutions })),
          catchError(err => of(actions.error({ error: err })))
        );
      })
    )
  );

  loadEntities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSuccess),
      withLatestFrom(this.store$.select(store => store.Solutions)),
      switchMap(([action]) => {
        const ids = [];
        action.solutions.forEach(solution =>
          solution.uniqueArticleData.forEach(data => {
            if (data.trimbleId != "" && !ids.includes(data.trimbleId)) {
              ids.push(data.trimbleId);
            }
          })
        );

        return this.msdsService.getComponents(ids)
        .pipe(map(entities => actions.loadDescriptions({ entities })),
        catchError(err => of(actions.error({error: err})))
        );
      })
    )
  );

  loadDescriptions$ = createEffect(() =>
  this.actions$.pipe(
    ofType(actions.loadDescriptions),
    withLatestFrom(this.store$.select(store => store)),
    map(([action, solutions]) => {
      const mappedSolutions = _.cloneDeep(solutions.Solutions.solutions);
      action.entities.forEach(ent => {
      mappedSolutions.map(sol => {
        sol.uniqueArticleData.map(data => {
          if (data.trimbleId === ent.id) {
            data.descriptionToDisplay = this.getDescription(ent);
          }
        });
      });
    });
      return actions.loadDescriptionsSuccess({ solutionsWithDescription: mappedSolutions });
    })
  )
  );

  private getDescription(ent: Entity): string {
    return (
      ent.attributeSets[this.catalogArticleKey].data.articleProviderName +
      this.stringWhiteSpace +
      ent.attributeSets[this.catalogArticleKey].data.productlineName +
      this.stringWhiteSpace +
      ent.attributeSets[this.catalogArticleKey].data.productSeries +
      this.stringWhiteSpace +
      (ent.attributeSets[this.catalogArticleKey].data.diameter1Description
        ? ent.attributeSets[this.catalogArticleKey].data.diameter1Description
        : this.stringEmpty) +
      this.stringWhiteSpace +
      (ent.attributeSets[this.catalogArticleKey].data.diameter2Description
        ? ent.attributeSets[this.catalogArticleKey].data.diameter2Description
        : this.stringEmpty) +
      this.stringWhiteSpace +
      (ent.attributeSets[this.catalogArticleKey].data.diameter3Description
        ? ent.attributeSets[this.catalogArticleKey].data.diameter3Description
        : this.stringEmpty) +
      this.stringWhiteSpace +
      (ent.attributeSets[this.catalogArticleKey].data.diameter4Description
        ? ent.attributeSets[this.catalogArticleKey].data.diameter4Description
        : this.stringEmpty)
    );
  }
}
