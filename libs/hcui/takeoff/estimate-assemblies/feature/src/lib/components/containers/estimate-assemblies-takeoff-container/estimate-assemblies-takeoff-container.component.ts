import { Component, inject, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimate-assemblies-takeoff-container',
  templateUrl: './estimate-assemblies-takeoff-container.component.html',
  styleUrls: ['./estimate-assemblies-takeoff-container.component.scss'],
  providers: [EstimateAssembliesTakeoffContainerFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateAssembliesTakeoffContainerComponent implements OnInit {
  @Input() gridStoreKey = 'estimate-assemblies-grid';

  isDisplayTakeoffEstimateAssemblyPanel$: Observable<boolean>;
  isTakeoffPanelVisible = false;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(private estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade) {
    this.coreTakeoffApi.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit(): void {
    this.isDisplayTakeoffEstimateAssemblyPanel$ =
      this.estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$;
  }

  onTakeoffAssemblyClicked(assembly: { itemId: string; catalog: string }) {
    this.estimateAssembliesTakeoffContainerFacade.takeoffContentSelected(assembly);
    this.isTakeoffPanelVisible = true;
  }
}
