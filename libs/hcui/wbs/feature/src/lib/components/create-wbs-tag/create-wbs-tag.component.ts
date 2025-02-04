import { CommonModule } from '@angular/common';
import { Component, computed, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';

@Component({
  selector: 'mep-create-wbs-tag',
  standalone: true,
  imports: [CommonModule, FormsModule, DxPopupModule, DxTemplateModule, TranslocoModule],
  templateUrl: './create-wbs-tag.component.html',
  styleUrl: './create-wbs-tag.component.scss',
})
export class CreateWbsTagComponent {
  private wbsFacade = inject(WbsFacade);

  visible = computed(() => this.wbsFacade.isCreateWbsTagPopupVisible());

  closePopUp() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(false);
  }
}
