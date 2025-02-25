import { CommonModule } from '@angular/common';
import { Component, computed, inject, ViewChild, ElementRef, effect } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormGroup, Validators, FormBuilder, AbstractControl } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { Guid } from 'guid-typescript';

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
export class CreateWbsTagComponent {
  private wbsFacade = inject(WbsFacade);
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);
  @ViewChild('tagName') tagNameInput: ElementRef;

  newWbsTagForm: FormGroup;
  currentBreakdown: { categoryId: string; name: string };
  availableBreakdowns: { categoryId: string; name: string }[] = [];
  onSubmit = false;

  visible = computed(() => this.wbsFacade.isCreateWbsTagPopupVisible());

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {
    this.newWbsTagForm = this.formBuilder.group({
      tagName: ['', [Validators.required, this.whitespaceValidator, this.wbsAlreadyExists.bind(this)]],
    });

    this.availableBreakdowns = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .map((item) => ({
        categoryId: item.id,
        name: this.getTranslatedWbsTreeName(item.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    effect(() => {
      if (this.visible()) {
        const categoryId = this.wbsFacade.categoryWbsTagId();
        this.currentBreakdown = this.availableBreakdowns.find((breakdown) => breakdown.categoryId === categoryId);
      }
    });
  }

  closePopUp() {
    this.onSubmit = false;
    this.wbsFacade.isCreateWbsTagPopupVisible.set(false);
    this.wbsFacade.categoryWbsTagId.set('');
    this.currentBreakdown = null;
    this.newWbsTagForm.reset();
  }

  onShown() {
    this.tagNameInput.nativeElement.focus();
  }

  onTextChanged() {
    this.onSubmit = false;
  }

  onSubmitWbsForm() {
    this.onSubmit = true;

    if (this.newWbsTagForm.invalid) {
      this.onShown();
      return;
    }

    const wbsNode: WbsNode = {
      id: Guid.create().toString(),
      nodeName: this.newWbsTagForm.value.tagName?.trim(),
      forestId: this.wbsFacade.customerForestId(),
      treeId: this.currentBreakdown.categoryId,
      deleted: false,
    };
    this.wbsFacade.createNode(wbsNode);
    this.closePopUp();
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { required: true } : null;
  }

  private wbsAlreadyExists(control: AbstractControl) {
    const wbsTagNamesForCurrentTree = this.wbsFacade.wbsNodes()
      .filter((tag) => tag.treeId === this.currentBreakdown?.categoryId)
      .map((tag) => tag.nodeName);

    const tagName = control?.value?.trim();
    return (wbsTagNamesForCurrentTree.includes(tagName) ? { existingWbs: true } : null);
  }
}
