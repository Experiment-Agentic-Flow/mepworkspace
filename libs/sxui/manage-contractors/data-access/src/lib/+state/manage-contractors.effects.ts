import { Injectable } from '@angular/core';
import * as ManageContractorsActions from './manage-contractors.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import {
  BatchResponse,
  ContactResponseItem,
  DistributorResponse,
  Relationship,
} from '@hcworkspace/sxui/manage-contractors/model';
import { DistributorService } from '../services/distributor.service';
import { ContractorService } from '../services/contractor.service';
import { forkJoin, of } from 'rxjs';
import { DistributorFilesService } from '../services/distributor-files.service';

const mockPriceColumns = {
  items: ['100', '200'],
  itemCount: 1,
  totalPages: 1,
  totalItems: 1,
  pageNumber: 1,
  pageSize: 100,
} as Paginated<string>;

@Injectable()
export class ManageContractorsEffects {
  getAllRelationships$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadAllRelationships),
      switchMap((action) =>
        this.relationshipMangerService.getRelationships(action.pageNumber, action.pageSize, action.distributorIds).pipe(
          map((relationships: Paginated<Relationship>) =>
            ManageContractorsActions.loadAllRelationshipsSuccess({ relationships })
          ),
          catchError(() => {
            return of(ManageContractorsActions.loadAllRelationshipsFailure());
          })
        )
      )
    )
  );

  getContractorDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadContractorDetails),
      mergeMap((action) =>
        this.contractorService.getContractorDetails(action.contractorIds).pipe(
          map((contractorDetails: BatchResponse<ContactResponseItem>) =>
            ManageContractorsActions.loadContractorDetailsSuccess({ contractorDetails })
          ),
          catchError(() => {
            return of(ManageContractorsActions.loadContractorDetailsFailure());
          })
        )
      )
    )
  );

  getDistributorBranches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadDistributorBranches),
      mergeMap((action) =>
        this.distributorService.getBranches(action.pageNumber, action.pageSize).pipe(
          map((distributorBranches: Paginated<DistributorResponse>) =>
            ManageContractorsActions.loadDistributorBranchesSuccess({ distributorBranches })
          ),
          catchError(() => {
            return of(ManageContractorsActions.loadDistributorBranchesFailure());
          })
        )
      )
    )
  );

  triggerLoadGetPrices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.openEditPopUp),
      map(() => ManageContractorsActions.loadPriceColumns({ pageNumber: 1, pageSize: 100 }))
    )
  );

  getPriceColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadPriceColumns),
      mergeMap((action) =>
        this.distributorFilesService.getPriceColumns(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns });
            }

            return ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns });
          }),
          catchError(() => {
            return of(ManageContractorsActions.loadPriceColumnsFailure());
          })
        )
      )
    )
  );

  updateRelationshipDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.updatedRelationshipDetails),
      mergeMap((action) => {
        return this.relationshipMangerService.updateRelationship(action.relationshipId, action.operations).pipe(
          map((response) => {
            if (response.status === 204) {
              return ManageContractorsActions.updatedRelationshipDetailsSuccess();
            }

            return ManageContractorsActions.updatedRelationshipDetailsFailure();
          }),
          catchError(() => {
            return of(ManageContractorsActions.updatedRelationshipDetailsFailure());
          })
        );
      })
    )
  );

  getDistributorUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadDistributorUsers),
      switchMap((action) =>
        this.relationshipMangerService.getDistributorUsers(action.pageNumber, action.pageSize).pipe(
          map((response) => {
            if (response.status === 204) {
              return ManageContractorsActions.loadDistributorUsersFailure({ errorMessage: 'No users were found' });
            }

            return ManageContractorsActions.loadDistributorUsersSuccess({ distributorUsers: response.body });
          }),
          catchError(() =>
            of(ManageContractorsActions.loadDistributorUsersFailure({ errorMessage: 'Failed to load users' }))
          )
        )
      )
    )
  );

  getDistributorContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.loadDistributorContacts),
      switchMap((action) =>
        this.relationshipMangerService
          .getDistributorContacts(action.pageNumber, action.pageSize, action.relationshipId)
          .pipe(
            map((response) => {
              if (response.status === 204) {
                return ManageContractorsActions.loadDistributorContactsFailure({
                  errorMessage: 'No distributor contacts were found',
                });
              }

              return ManageContractorsActions.loadDistributorContactsSuccess({ distributorContacts: response.body });
            }),
            catchError(() =>
              of(
                ManageContractorsActions.loadDistributorContactsFailure({
                  errorMessage: 'Failed to load distributor contacts',
                })
              )
            )
          )
      )
    )
  );

  updateDistributorContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.updateDistributorContacts),
      mergeMap((action) =>
        this.relationshipMangerService.updateDistributorContacts(action.contact, action.relationshipId).pipe(
          map(() => ManageContractorsActions.updateDistributorContactsSuccess()),
          catchError(() =>
            of(
              ManageContractorsActions.updateDistributorContactsFailure({
                errorMessage: 'Failed to update distributor contacts',
              })
            )
          )
        )
      )
    )
  );

  updateDistributorContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.updateDistributorContact),
      mergeMap((action) =>
        forkJoin(
          action.updatedSettings.map((act) => {
            return this.relationshipMangerService.updateDistributorContact(act.contactId, act.operation);
          })
        )
      ),
      map(() => ManageContractorsActions.updateDistributorContactSuccess()),
      catchError(() =>
        of(
          ManageContractorsActions.updateDistributorContactFailure({
            errorMessage: 'Failed to update distributor contact',
          })
        )
      )
    )
  );

  deleteDistributorContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.deleteDistributorContact),
      mergeMap((action) =>
        forkJoin(action.contactIds.map((id) => this.relationshipMangerService.deleteDistributorContact(id)))
      ),
      map(() => ManageContractorsActions.deleteDistributorContactSuccess()),
      catchError(() =>
        of(
          ManageContractorsActions.deleteDistributorContactFailure({
            errorMessage: 'Failed to delete distributor contact',
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private relationshipMangerService: RelationshipManagerService,
    private distributorService: DistributorService,
    private distributorFilesService: DistributorFilesService,
    private contractorService: ContractorService
  ) {}
}
