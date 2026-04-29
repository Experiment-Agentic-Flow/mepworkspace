import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { AddNewBomModel, BomLineInterface, BomModel } from '@hcworkspace/sxui/search/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isSearchItemEnabled$: Observable<boolean>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract selectedBom$: Observable<BomModel>;
  abstract selectedProject$: Observable<Project>;
  abstract isLoadBomsFailure$: Observable<any>;
  abstract isAddNewBomLinesSuccess$: Observable<any>;
  abstract isAddNewBomLinesFailure$: Observable<any>;
  abstract isAddNewBomSuccess$: Observable<any>;
  abstract isAddNewBomFailure$: Observable<any>;
  abstract searchOpenedFromBomPage$: Observable<boolean>;
  abstract boms$: Observable<Paginated<BomModel>>;
  abstract allUserProjects$: Observable<Project[]>;

  abstract loadAllBoms(projectId: string);
  abstract selectProject(projectId: string);
  abstract bomSelected(bom: BomModel);
  abstract addNewBom(bom: AddNewBomModel);
  abstract addNewBomLines(bomId: string, value: BomLineInterface[]);
}
