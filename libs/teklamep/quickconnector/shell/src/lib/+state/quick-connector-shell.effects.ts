/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { map, switchMap, catchError, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import * as actions from '../+state/quick-connector-shell.actions';
import { SolutionService } from '../solution-service/solution-service.service';
import { Entity } from '../util/element-model';
import { DiscoveryService } from '../discovery-service/discovery.service';

@Injectable()
export class QCEffects {
  stringEmpty = '';
  stringWhiteSpace = ' ';
  catalogArticleKey = 'catalogArticle';

  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>,
    private readonly solutionService: SolutionService,
    private readonly discoveryService: DiscoveryService
  ) {}

  loadSolutions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSolutions),
      switchMap(() => {
        return this.solutionService.getSolutions().pipe(
          map((solutions) => actions.loadSuccess({ solutions })),
          catchError((err) => of(actions.error({ error: err })))
        );
      })
    )
  );

  loadEntities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSuccess),
      withLatestFrom(this.store$.select((store) => store.Solutions)),
      switchMap(([action]) => {
        const ids = [];
        action.solutions.forEach((solution) =>
          solution.uniqueArticleData.forEach((data) => {
            if (data.trimbleId != '' && !ids.includes(data.trimbleId)) {
              ids.push(data.trimbleId);
            }
          })
        );

        //No solutions to load description -> close loading screen
        if(ids.length == 0){
          this.store$.dispatch(actions.loadDescriptionsSuccess({ solutionsWithDescription: action.solutions ? action.solutions : [] }));
          return;
        }

        return this.discoveryService.getComponents(ids).pipe(
          map((entities) => actions.loadDescriptions({ entities })),
          catchError((err) => of(actions.error({ error: err })))
        );
      })
    )
  );

  loadDescriptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadDescriptions),
      withLatestFrom(this.store$.select((store) => store)),
      map(([action, solutions]) => {
        const mappedSolutions = [...solutions.Solutions.solutions];
        action.entities.forEach((ent) => {
          mappedSolutions.map((sol) => {
            sol.uniqueArticleData.map((data) => {
              if (data.trimbleId === ent.id) {
                data.descriptionToDisplay = this.getDescription(ent);
                data.trimbnail = ent.trimbnail;
              }
            });
          });
        });
        return actions.loadDescriptionsSuccess({ solutionsWithDescription: mappedSolutions });
      })
    )
  );

  /**
   * Retrieving solutions show loading screen effect
   */
  retrievingSolutionsShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSolutions),
      map(() => {
        return actions.retrievingSolutionsShowLoadingScreen({
          showRetrievingSolutionsLoading: true,
        });
      })
    )
  );

  /**
   * Retrieving solutions hide loading screen effect
   */
  retrievingSolutionsHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadDescriptionsSuccess),
      map(() => {
        return actions.retrievingSolutionsShowLoadingScreen({
          showRetrievingSolutionsLoading: false,
        });
      })
    )
  );

  private getDescription(ent: Entity): string {
    return (
      ent.catalogArticleProperties['articleProviderName'] +
      this.stringWhiteSpace +
      ent.catalogArticleProperties['productlineName'] +
      this.stringWhiteSpace +
      ent.catalogArticleProperties['type'] +
      this.stringWhiteSpace +
      (ent.catalogArticleProperties['pressureStage']
        ? `PN${ent.catalogArticleProperties['pressureStage']}` + this.stringWhiteSpace
        : this.stringEmpty) +
      (ent.catalogArticleProperties['diameter1Description']
        ? ent.catalogArticleProperties['diameter1Description'] + this.stringWhiteSpace
        : this.stringEmpty) +
      (ent.catalogArticleProperties['diameter2Description']
        ? ent.catalogArticleProperties['diameter2Description'] + this.stringWhiteSpace
        : this.stringEmpty) +
      (ent.catalogArticleProperties['diameter3Description']
        ? ent.catalogArticleProperties['diameter3Description'] + this.stringWhiteSpace
        : this.stringEmpty) +
      (ent.catalogArticleProperties['diameter4Description']
        ? ent.catalogArticleProperties['diameter4Description']
        : this.stringEmpty)
    );
  }
}
