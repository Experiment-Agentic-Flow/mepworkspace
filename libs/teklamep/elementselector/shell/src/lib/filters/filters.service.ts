/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, Subject, of, EMPTY } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

import {
  categories,
  pipeCategories,
  ductFittingsCategories,
  ductCategories,
} from '@hcworkspace/teklamep/elementselector/util';
import { FilterItem, Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { sortObjectsArrayByProperties } from '@hcworkspace/teklamep/shared/utils/helpers';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';
import { select, Store } from '@ngrx/store';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor(
    private readonly translateService: TranslocoService,
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>
  ) {}

  loadCategories(): Observable<any> {
    let fittingsMap = new Map<string, Property[]>();
    let defaultFitting: string = null;
    let discipline: string = null;
    this.filtersStore
      .pipe(select(fromESShellReducer.getDiscipline))
      .subscribe((data) => (discipline = data.discipline));

    if (
      !UserConfig.Category ||
      (UserConfig.Category !== UserConfig.PipesCategory && UserConfig.Category !== UserConfig.DuctsCategory)
    ) {
      fittingsMap = discipline === UserConfig.PipeDiscipline ? categories : ductFittingsCategories;
      const fittingsKey = Array.from(fittingsMap.keys());
      defaultFitting = fittingsKey[0];
    } else {
      fittingsMap = discipline === UserConfig.PipeDiscipline ? pipeCategories : ductCategories;
      const fittingsKey = Array.from(fittingsMap.keys());
      defaultFitting = fittingsKey[0];
    }

    const categoriesList = Array.from(fittingsMap.keys());
    return of({ categoriesList, defaultFitting });
  }
}
