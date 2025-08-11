import { Component, inject, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimate-assemblies-takeoff-container',
  templateUrl: './estimate-assemblies-takeoff-container.component.html',
  styleUrls: ['./estimate-assemblies-takeoff-container.component.scss'],
  providers: [EstimateAssembliesTakeoffContainerFacade],
  standalone: false
})
export class EstimateAssembliesTakeoffContainerComponent implements OnInit {
  @Input() gridStoreKey = 'estimate-assemblies-grid';

  isDisplayTakeoffEstimateAssemblyPanel$: Observable<boolean>;
  isTakeoffPanelVisible = false;
  private coreTakeoffFacade = inject(CoreTakeoffFacade);

  constructor(private estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit(): void {
    this.isDisplayTakeoffEstimateAssemblyPanel$ = this.estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$;
  }

  onTakeoffContentSelected(item: EstimateLineItem) {
    this.estimateAssembliesTakeoffContainerFacade.takeoffContentSelected(item);
     this.isTakeoffPanelVisible = true;
  }
}
