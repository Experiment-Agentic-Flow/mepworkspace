import { CommonModule } from '@angular/common';
import { Component, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoModule } from '@jsverse/transloco';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTotalPricingAndLaborComponent } from '../assembly-total-pricing-and-labor/assembly-total-pricing-and-labor.component';
import { StageTotalPricingAndLaborComponent } from '../stage-total-pricing-and-labor/stage-total-pricing-and-labor.component';

@Component({
  selector: 'mep-assembly-editor-shell',
  templateUrl: './assembly-editor-shell.component.html',
  styleUrls: ['./assembly-editor-shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    HcuiTakeoffCoreFeatureModule,
    ReactiveFormsModule,
    AssemblyItemSearchComponent,
    AssemblyItemsGridComponent,
    TranslocoModule,
    AssemblyTotalPricingAndLaborComponent,
    StageTotalPricingAndLaborComponent,
  ],
})
export class AssemblyEditorShellComponent {
  takeoffForm = input<FormGroup>();
  assemblyCategory = input<AssemblyCategory>();
  readonly isAssemblyItemSearchVisible = signal(false);
  readonly SpecializedBase = AssemblyCategory.SpecializedBase;

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible.set(false);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible.set(true);
  }
}
