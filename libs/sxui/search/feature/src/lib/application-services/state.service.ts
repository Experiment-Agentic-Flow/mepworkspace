import { Observable } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AddNewBomModel, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { BomLineInterface } from '../..';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class StateService {
  abstract isSearchItemEnabled$: Observable<boolean>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract selectedBom$: Observable<BomModel>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract isLoadBomsFailure$: Observable<any>;
  abstract isAddNewBomLinesSuccess$: Observable<any>;
  abstract isAddNewBomLinesFailure$: Observable<any>;
  abstract isAddNewBomSuccess$: Observable<any>;
  abstract isAddNewBomFailure$: Observable<any>;
  abstract searchOpenedFromBomPage$: Observable<boolean>;
  abstract boms$: Observable<Paginated<BomModel>>;
  abstract allUserProjects$: Observable<ProjectResponse[]>;

  abstract loadAllBoms(projectId: string);
  abstract selectProject(projectId: string);
  abstract bomSelected(bom: BomModel);
  abstract openSearchPageFromBomItem(searchOpenedFromBomPage: boolean);
  abstract addNewBom(bom: AddNewBomModel);
  abstract addNewBomLines(bomId: string, value: BomLineInterface[]);
}
