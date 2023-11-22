import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-estimate-assemblies-takeoff-container',
  templateUrl: './estimate-assemblies-takeoff-container.component.html',
  styleUrls: ['./estimate-assemblies-takeoff-container.component.scss'],
  providers: [EstimateAssembliesTakeoffContainerFacade]
})
export class EstimateAssembliesTakeoffContainerComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  @Input() gridStoreKey = 'estimate-assemblies-grid';

  isDisplayTakeoffEstimateAssemblyPanel$: Observable<boolean>;

  constructor(private estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade) {}

  ngOnInit(): void {
    this.isDisplayTakeoffEstimateAssemblyPanel$ = this.estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$;
  }

  onTakeoffContentSelected(item: EstimateLineItem) {
    this.estimateAssembliesTakeoffContainerFacade.takeoffContentSelected(item);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
