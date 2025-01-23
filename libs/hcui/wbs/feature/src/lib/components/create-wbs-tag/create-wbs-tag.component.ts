import { CommonModule } from '@angular/common';
import { Component, computed, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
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
  private wbsApi = inject(HcuiWbsApi);

  visible = computed(() => this.wbsApi.isCreateWbsTagPopupVisible());

  closePopUp() {
    this.wbsApi.isCreateWbsTagPopupVisible.set(false);
  }
}
