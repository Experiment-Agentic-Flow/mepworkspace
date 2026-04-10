import { KeyValue } from '@angular/common';
import { Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as DataAccessActions from './actions';
import { fabQuery } from './selectors';

export interface ApiErrors {
  title: string;
  errors: KeyValue<string, string[]>;
}

@Injectable({ providedIn: 'root' })
export class DataAccessFacade {
  public sessionToken: SessionToken = null;
  public readonly apiErrors = signal<ApiErrors>(null);

  public readonly picklistsRead = signal<boolean>(false);
  public readonly locationRegionPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly projectTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly projectSortPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly buildingTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly materialOptionPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly materialTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly countryPicklist$: Observable<KeyValue<string, string>[]>;
  public readonly contractTypePicklist$: Observable<KeyValue<string, string>[]>;
  public readonly priorityPicklist$: Observable<KeyValue<string, string>[]>;

  constructor(
    private store: Store,
    mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed()).subscribe((sessionToken) => {
      this.sessionToken = sessionToken;
    });

    this.locationRegionPicklist$ = this.store.pipe(select(fabQuery.getLocationRegionPicklist));
    this.projectTypePicklist$ = this.store.pipe(select(fabQuery.getProjectTypePicklist));
    this.projectSortPicklist$ = this.store.pipe(select(fabQuery.getProjectSortPicklist));
    this.buildingTypePicklist$ = this.store.pipe(select(fabQuery.getBuildingTypePicklist));
    this.materialOptionPicklist$ = this.store.pipe(select(fabQuery.getMaterialOptionPicklist));
    this.materialTypePicklist$ = this.store.pipe(select(fabQuery.getMaterialTypePicklist));
    this.countryPicklist$ = this.store.pipe(select(fabQuery.getCountryPicklist));
    this.contractTypePicklist$ = this.store.pipe(select(fabQuery.getContractTypePicklist));
    this.priorityPicklist$ = this.store.pipe(select(fabQuery.getPriorityPicklist));
  }

  public getPicklists(listNames: string[]): void {
    this.picklistsRead.set(true);
    this.store.dispatch(DataAccessActions.getPicklists({ listNames }));
  }

  public clearApiErrors(): void {
    this.apiErrors.set(null);
  }
}
