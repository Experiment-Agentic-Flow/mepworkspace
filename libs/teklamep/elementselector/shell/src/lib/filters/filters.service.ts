/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import {
  ContentService,
  FilterItem,
  Property,
  PropertyConstants,
  ViewBodyFilter,
} from '@hcworkspace/teklamep/shared/content-service';
import { ElementSelectorConfig, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import {
  RoundShape,
  pipeCategories,
  RectangularShape,
  shapesFittings,
  Discipline,
  ductRectangularCategories,
  ductRoundCategories,
  pipeFittingsCategories,
} from '@hcworkspace/teklamep/elementselector/util';
import { map } from 'rxjs/internal/operators/map';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor(private readonly contentService: ContentService) {}

  // TO_DO_TOPAZ: get dinamic from topaz
  loadCategories(discipline: string, currentShape: FilterItem): Observable<any> {
    let categoriesMap: Map<string, Property[]>;

    if (
      (UserConfig.getPortalConfig<ElementSelectorConfig>()?.openMode ?? UserConfig.OpenMode) === OpenMode.ForFlowpaths
    ) {
      if (discipline === Discipline.Piping) {
        categoriesMap = pipeCategories;
      } else {
        categoriesMap =
          currentShape.name.toLocaleLowerCase() === RoundShape.toLocaleLowerCase()
            ? ductRoundCategories
            : ductRectangularCategories;
      }
    } else {
      if (discipline === Discipline.Piping) {
        categoriesMap = pipeFittingsCategories;
      } else {
        categoriesMap = util.shapesFittings.get(currentShape.id);
      }
    }
    const defaultFitting = categoriesMap.keys().next().value;
    return of({ categoriesMap, defaultFitting });
  }

  // TO_DO_TOPAZ: get dinamic from topaz
  getAvailableShapes(discipline: string): Observable<FilterItem[]> {
    let shapesList = [];
    if (discipline === Discipline.Piping) {
      shapesList = [RoundShape];
    } else {
      shapesList =
        (UserConfig.getPortalConfig<ElementSelectorConfig>()?.openMode ?? UserConfig.OpenMode) === OpenMode.ForFlowpaths
          ? [RoundShape, RectangularShape]
          : [...shapesFittings.keys()];
    }
    return of(
      shapesList.map((value) => {
        return {
          id: value,
          name: value,
        };
      })
    );
  }

  getAvailableDisciplines(): Observable<FilterItem[]> {
    return this.contentService.getProductClassifications(PropertyConstants.TradeDisciplines).pipe(
      map((result) =>
        result?.classifications.items.map((value: any) => ({
          id: value,
          name: value,
        }))
      )
    );
  }
}
