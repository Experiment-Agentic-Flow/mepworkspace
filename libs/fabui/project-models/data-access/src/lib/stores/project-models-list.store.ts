import { computed, inject } from '@angular/core';
import {
  FilterElement,
  FilterGroup,
  IModel,
  PaginationMetadata,
  SearchModelsRequest,
} from '@hcworkspace/fabui/project-models/models';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, pipe } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { ProjectModelsService } from '../services/project-models.service';

const PAGE_SIZE = 20;
const INGESTION_COMPLETED_STATUS = 'ingestionCompleted';
const NEW_STATUS = 'new';

interface PaginatedModelsState {
  models: IModel[];
  pagination: PaginationMetadata;
  loading: boolean;
  error: string | null;
  projectId: string | null;
}

const initialState: PaginatedModelsState = {
  models: [],
  pagination: {},
  loading: false,
  error: null,
  projectId: null,
};

function createPaginatedModelsStore(conditions: FilterElement[]) {
  return signalStore(
    withState<PaginatedModelsState>(initialState),
    withComputed(({ pagination }) => ({
      hasMore: computed(() => pagination().hasNext ?? false),
    })),
    withMethods((store) => {
      const service = inject(ProjectModelsService);

      const executeLoad = rxMethod<{ projectId: string; pageIndex: number }>(
        pipe(
          tap(({ pageIndex }) =>
            patchState(store, {
              loading: true,
              error: null,
              ...(pageIndex === 0 ? { models: [] } : {}),
            })
          ),
          switchMap(({ projectId, pageIndex }) => {
            const statusFilter: FilterGroup = {
              group: 'AND',
              conditions,
            };
            const request: SearchModelsRequest = {
              pagination: { pageIndex, pageSize: PAGE_SIZE },
              search: { filters: statusFilter },
            };
            return service.searchModelsByProject(projectId, request, 'project-models-list').pipe(
              tap((response) => {
                patchState(store, {
                  models: pageIndex === 0 ? (response.data ?? []) : [...store.models(), ...(response.data ?? [])],
                  pagination: response.pagination ?? {},
                  loading: false,
                });
              }),
              catchError(() => {
                patchState(store, { loading: false, error: 'Failed to load models' });
                return EMPTY;
              })
            );
          })
        )
      );

      return {
        loadPage(projectId: string, pageIndex: number): void {
          patchState(store, { projectId });
          executeLoad({ projectId, pageIndex });
        },
        loadMore(): void {
          const id = store.projectId();
          if (!id || store.loading()) return;
          executeLoad({ projectId: id, pageIndex: (store.pagination().pageIndex ?? 0) + 1 });
        },
        reset(): void {
          patchState(store, initialState);
        },
      };
    })
  );
}

export const FabricationModelsStore = createPaginatedModelsStore([
  { field: 'status', operator: 'eq', values: [INGESTION_COMPLETED_STATUS] },
]);
export const NewModelsStore = createPaginatedModelsStore([{ field: 'status', operator: 'eq', values: [NEW_STATUS] }]);
export const OtherModelsStore = createPaginatedModelsStore([
  { field: 'status', operator: 'ne', values: [INGESTION_COMPLETED_STATUS] },
  { field: 'status', operator: 'ne', values: [NEW_STATUS] },
]);
