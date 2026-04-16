import { CommonModule } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';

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
  ],
  standalone: true,
})
export class AssemblyEditorShellComponent {
  estimatesApi = inject(EstimatesApi);
  takeoffForm = input<FormGroup>();
  
  readonly estimateCurrency = this.estimatesApi.currency;
  readonly isAssemblyItemSearchVisible = signal(false);

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible.set(false);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible.set(true);
  }
}
