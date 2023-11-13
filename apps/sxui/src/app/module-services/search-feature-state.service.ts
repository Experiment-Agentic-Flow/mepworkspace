import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { SearchStateService } from '@hcworkspace/sxui/search/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { SxSearchConfigFactory } from '@hcworkspace/sxui/search/feature';
import { ProjectResponse } from "@hcworkspace/shared/platform/projects/model";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { BomsService } from "@hcworkspace/sxui/procurement-projects/feature";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";
import { AddNewBomModel, BomLineInterface, BomModel } from "@hcworkspace/sxui/search/model";

@Injectable({
    providedIn: 'root',
  })
  export class SearchFeatureStateService extends SearchStateService {
    isSearchItemEnabled$: Observable<boolean>;
    searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
    selectedBom$: Observable<BomModel>;
    selectedProject$: Observable<ProjectResponse>;
    isLoadBomsFailure$: Observable<any>;
    isAddNewBomLinesSuccess$: Observable<any>;
    isAddNewBomLinesFailure$: Observable<any>;
    isAddNewBomSuccess$: Observable<any>;
    isAddNewBomFailure$: Observable<any>;
    searchOpenedFromBomPage$: Observable<boolean>;
    boms$: Observable<Paginated<BomModel>>;
    allUserProjects$: Observable<ProjectResponse[]>;

    constructor(
      private licenseFacade: LicenseFacade,
      private projectsFacade: SxuiProjectsFacade,
      private bomsService: BomsService,
      searchConfigFactory: SxSearchConfigFactory,
    ) {
        super();

        this.isSearchItemEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_SearchItemForBoms));
        this.searchProviderConfigs$ = searchConfigFactory.getSearchConfigs();
        this.selectedBom$ = this.projectsFacade.selectedBom$;
        this.selectedProject$ = this.projectsFacade.selectedProject$;
        this.isLoadBomsFailure$ = this.projectsFacade.isLoadBomsFailure$;
        this.isAddNewBomLinesSuccess$ = this.projectsFacade.isAddNewBomLinesSuccess$;
        this.isAddNewBomLinesFailure$ = this.projectsFacade.isAddNewBomLinesFailure$;
        this.isAddNewBomSuccess$ = this.projectsFacade.isAddNewBomSuccess$;
        this.isAddNewBomFailure$ = this.projectsFacade.isAddNewBomFailure$;
        this.searchOpenedFromBomPage$ = this.projectsFacade.searchOpenedFromBomPage$;
        this.boms$ = this.projectsFacade.boms$;
        this.allUserProjects$ = this.projectsFacade.allUserProjects$;
      }

    loadAllBoms(projectId: string) {
      this.bomsService.loadAllBoms(projectId);
    }

    selectProject(projectId: string) {
      this.projectsFacade.selectProject(projectId);
    }

    bomSelected(bom: BomModel) {
      this.projectsFacade.bomSelected(bom);
    }

    openSearchPageFromBomItem(searchOpenedFromBomPage: boolean) {
      this.projectsFacade.openSearchPageFromBomItem(searchOpenedFromBomPage);
    }

    addNewBom(bom: AddNewBomModel) {
      this.projectsFacade.addNewBom(bom);
    }

    addNewBomLines(bomId: string, value: BomLineInterface[]) {
      this.projectsFacade.addNewBomLines(bomId, value);
    }
  }
