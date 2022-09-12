import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/orders/feature';
import { Injectable } from "@angular/core";
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

@Injectable({
  providedIn: 'root',
})
export class OrdersStateService extends StateService {
  selectedProjectId$: Observable<string>;
  selectedProject$: Observable<ProjectResponse>;

  constructor (
    private projectsFacade: ProjectsFacade,
  ) {
    super();
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  }
}
