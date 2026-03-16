import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentItem,
  ContentProvider,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { WorkbenchAssemblyContentItemMapper } from '../../utils/workbench-assembly-content-item-mapper';

@Injectable({ providedIn: 'root' })
export class SeededWorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  laborUnits: LaborUnits;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi,
    private toastService: MepToastService,
    private workbenchAssemblyContentItemMapper: WorkbenchAssemblyContentItemMapper
  ) {
    this.estimatesApi.laborUnits$.pipe(takeUntilDestroyed()).subscribe((laborUnits) => {
      this.laborUnits = laborUnits;
    });
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const assemblyDetails$ = this.assemblyLibrarySearchService.getAssemblySeededDetails(assemblyId);

    return assemblyDetails$.pipe(
      map((assembly) => {
        return this.workbenchAssemblyContentItemMapper.mapAssemblyDetailsToContentItem(
          assemblyId,
          assembly,
          WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          this.laborUnits
        );
      }),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
          this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);
        return throwError(error);
      })
    );
  }
}
