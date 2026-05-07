import { CommonModule } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoModule } from '@jsverse/transloco';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTotalPricingAndLaborComponent } from '../assembly-total-pricing-and-labor/assembly-total-pricing-and-labor.component';

@Component({
  selector: 'mep-assembly-editor-shell',
  templateUrl: './assembly-editor-shell.component.html',
  styleUrls: ['./assembly-editor-shell.component.scss'],
  imports: [
    CommonModule,
    HcuiTakeoffCoreFeatureModule,
    ReactiveFormsModule,
    AssemblyItemSearchComponent,
    AssemblyItemsGridComponent,
    TranslocoModule,
    AssemblyTotalPricingAndLaborComponent
  ],
  standalone: true,
})
export class AssemblyEditorShellComponent {
  takeoffForm = input<FormGroup>();
  readonly isAssemblyItemSearchVisible = signal(false);

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible.set(false);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible.set(true);
  }
}
