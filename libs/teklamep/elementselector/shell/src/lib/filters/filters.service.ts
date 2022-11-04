/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import { ContentService, FilterItem, Property, PropertyConstants, ViewBodyFilter } from '@hcworkspace/teklamep/shared/content-service';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import {
  RoundShape,
  pipeCategories,
  RectangularShape,
  shapesFittings,
  Discipline,
  ductRectangularCategories,
  ductRoundCategories,
} from '@hcworkspace/teklamep/elementselector/util';
import { map } from 'rxjs/internal/operators/map';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor(private readonly contentService: ContentService) {}
  
 // TODO: get dinamic from topaz 
  loadCategories(discipline: string, currentShape: FilterItem): Observable<any> {
    let categoriesMap: Map<string, Property[]>;

    if (UserConfig.OpenMode === OpenMode.ForFlowpaths) {
      if (discipline === Discipline.Piping) {
        categoriesMap = pipeCategories;
      } else {
        categoriesMap = currentShape.name === RoundShape ? ductRoundCategories : ductRectangularCategories;
      }
    } else {
      categoriesMap = util.shapesFittings.get(currentShape.id);
    }

    const defaultFitting = categoriesMap.keys().next().value;
    return of({ categoriesMap, defaultFitting });
  }

  getAvailableShapes(discipline: string) {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    return this.contentService.getComponentClassifications(PropertyConstants.Shape,[disciplineFilter]).pipe(
      map((result) =>
        result?.classifications.items.map((value: any) => ({
          id: value,
          name: value,
        }))
      )
    );
  }
  getAvailableDisciplines(): Observable<FilterItem[]> {

    //this should be refactored 
    const stabiViewFilter: ViewBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    return this.contentService.getComponentClassifications(PropertyConstants.TradeDisciplines, [stabiViewFilter]).pipe(
      map((result) =>
        result?.classifications.items.map((value: any) => ({
          id: value,
          name: value,
        }))
      )
    );
  }
}
