import { Component, computed, inject, input } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { DxTreeListModule } from 'devextreme-angular';

@Component({
  selector: 'mep-specialized-stage-items',
  imports: [DxTreeListModule],
  templateUrl: './stage-items.component.html',
  styleUrl: './stage-items.component.scss',
  standalone: true,
})
export class StageItemsComponent {
  stageType = input.required<SpecializedTakeoffStages>();

  private assemblyFacade = inject(AssemblyFacade);

  readonly stageItems = computed(() => {
    switch (this.stageType()) {
      case SpecializedTakeoffStages.Accessories:
        return this.assemblyFacade.specializedAccessoriesItems();
      case SpecializedTakeoffStages.Wiring:
        return this.assemblyFacade.specializedWiringItems();
    }
  });
}
