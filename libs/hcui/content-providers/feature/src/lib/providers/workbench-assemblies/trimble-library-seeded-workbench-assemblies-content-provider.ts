import { inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, switchMap, throwError, withLatestFrom } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { WorkbenchAssemblyContentItemMapper } from '../../utils/workbench-assembly-content-item-mapper';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySeededWorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  private laborUnits: LaborUnits;
  private readonly assemblyLibrarySearchService = inject(AssemblyLibrarySearchService);
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly toastService = inject(MepToastService);
  private readonly workbenchAssemblyContentItemMapper = inject(WorkbenchAssemblyContentItemMapper);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  constructor() {
    this.estimatesApi.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.assemblyLibrarySearchService.getAssemblySeededDetails(assemblyId).pipe(
      map((assembly) =>
        this.workbenchAssemblyContentItemMapper.mapAssemblyDetailsToContentItem(
          assemblyId,
          assembly,
          WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          this.laborUnits
        )
      ),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
          this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);
        return throwError(error);
      })
    );

    return itemDetails$.pipe(
      withLatestFrom(this.estimatesApi.laborUnits$),
      switchMap(([item, laborUnit]) =>
        this.trimbleContentExplorerApi
          .updateContentItemsWithCustomProperties(item.children, laborUnit)
          .catch(() => Promise.reject())
          .then((updatedChildren) => ({
            ...item,
            children: updatedChildren,
          }))
      )
    );
  }
}
