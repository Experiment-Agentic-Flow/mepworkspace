import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  inject,
  ViewChild,
  ElementRef,
  OnInit,
  effect,
  OnDestroy,
  Signal,
  signal,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

@Component({
  selector: 'mep-create-wbs-tag',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DxPopupModule,
    DxTemplateModule,
    TranslocoModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
  ],
  templateUrl: './create-wbs-tag.component.html',
  styleUrl: './create-wbs-tag.component.scss',
})
export class CreateWbsTagComponent implements OnDestroy {
  private wbsFacade = inject(WbsFacade);
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);

  visible = computed(() => this.wbsFacade.isCreateWbsTagPopupVisible());

  newWbsTagForm: FormGroup<{
    tagName: FormControl<string>;
  }>;
  currentBreakdown: { id: string; name: string };
  availableBreakdowns: { id: string; name: string }[] = [];
  @ViewChild('tagName') tagNameInput: ElementRef;

  constructor(private translocoService: TranslocoService) {
    const wbsTreeList = this.hcuiEstimatesApi.estimateWbsTreeList();

    this.availableBreakdowns = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .map((item) => ({
        id: item.id,
        name: this.getTranslatedWbsTreeName(item.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    this.newWbsTagForm = new FormGroup({
      tagName: new FormControl(''),
    });

    effect(() => {
      const categoryId = this.wbsFacade.categoryWbsTagId();
      this.currentBreakdown = this.availableBreakdowns.find((breakdown) => breakdown.id === categoryId);
    });
  }

  ngOnDestroy(): void {
    this.currentBreakdown = null;
    this.newWbsTagForm.reset();
  }

  closePopUp() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(false);
    this.wbsFacade.categoryWbsTagId.set('');
    this.ngOnDestroy();
  }

  onShown() {
    this.tagNameInput.nativeElement.focus();
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }
}
