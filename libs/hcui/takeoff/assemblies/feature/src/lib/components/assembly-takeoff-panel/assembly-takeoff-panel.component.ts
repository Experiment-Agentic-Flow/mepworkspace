import { Component, Input, OnDestroy, OnInit, Signal } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
  providers: [AssemblyFacade],
  standalone: false,
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {
  @Input() assemblyCategory: AssemblyCategory;

  isDestroyed$ = new Subject<void>();
  currency: Signal<string>;
  isAssemblyItemSearchVisible = false;
  assemblyTakeoffPanelStorageKey = 'assembly-takeoff-panel';

  constructor(
    private estimatesApi: EstimatesApi,
    private assemblyFacade: AssemblyFacade
  ) {}

  ngOnInit() {
    this.currency = this.estimatesApi.currency;
  }

  onTakeoffCommitted(annotationGroups?: AnnotationGroup[]) {
    this.assemblyFacade.takeoffCommitted(annotationGroups);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
