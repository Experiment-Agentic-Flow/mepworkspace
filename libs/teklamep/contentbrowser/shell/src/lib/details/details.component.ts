/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { ScrollBarResult, EntityListMocks } from '@hcworkspace/teklamep/shared/entity-list';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as fromStateActions from '../+state/content-browser.actions';
import * as mapper from './entity-mapper';
import { Subject } from 'rxjs';
import { EntityState } from '../+state/content-browser.reducer';

@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  entityDetailsNoSelectionText = 'Please select something';
  resetEntityListSubject = new Subject<any>();
  currentError: any;

  product: any = undefined;

  showDetailProperties: DetailProperty[] = [];
  showListProperties: DetailProperty[] = [];

  constructor(
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly entityState: Store<EntityState>
  ) {}

  ngOnInit(): void {
    this.showListProperties = mapper.valvesListMap;
    this.setError();
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.currentError = error;
        this.disableUiInteractions();
      }
    });
  }

  private mapEntity(category: string) {
    switch (true) {
      case category.includes('VALVE'):
        {
          this.showDetailProperties = mapper.valvesDetailsMap;
        }
        break;
      case category.includes('PUMP'):
        {
          this.showDetailProperties = mapper.pumpsDetailsMap;
        }
        break;
    }
  }

  loadCallback = (): ScrollBarResult => {
    if (this.currentError) {
      return;
    }
    //Temporary so we can see some items in the list
    const valve = EntityListMocks.parsedValve;
    var content = [valve, valve, valve, valve, valve, valve, valve, valve, valve, valve, valve];

    return { entitiesResulted: content, isNextPage: true };
  };

  selectEntity(entity: any) {
    this.product = entity ? entity : {};
    this.entityState.dispatch(fromStateActions.changeSelectedEntity({ selectedEntity: this.product }));
    if (entity) {
      this.mapEntity(entity.category);
    }
  }

  disableUiInteractions() {
    this.resetEntityListSubject.next();
  }
}
