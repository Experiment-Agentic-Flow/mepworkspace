/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AdViewModel } from '../../app/models/ad-view-model';
import { SearchFiltersViewModel } from '../../app/models/search-filters-view-model';

@Injectable({
  providedIn: 'root',
})
export class MockFiltersService {
  constructor() {}

  public getAds() {
    return of([]);
  }

  public getSearch() {
    return of([]);
  }

  public getRegions() {
    return of([]);
  }

  public clearFilters() {}
}
