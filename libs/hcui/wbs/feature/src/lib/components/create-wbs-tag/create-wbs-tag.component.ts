import { CommonModule } from '@angular/common';
import { Component, computed, inject, ViewChild, ElementRef, effect } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { Guid } from 'guid-typescript';
import { BehaviorSubject } from 'rxjs';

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
  onSubmit$ = new BehaviorSubject<boolean>(false);;

  visible = computed(() => this.wbsFacade.isCreateWbsTagPopupVisible());

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {
    this.availableBreakdowns = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .map((item) => ({
        categoryId: item.id,
        name: this.getTranslatedWbsTreeName(item.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    this.newWbsTagForm = this.formBuilder.group({
      tagName: ['', Validators.required],
    });

    effect(() => {
      if (this.visible()) {
        const categoryId = this.wbsFacade.categoryWbsTagId();
        this.currentBreakdown = this.availableBreakdowns.find((breakdown) => breakdown.categoryId === categoryId);
      }
    });
  }

  closePopUp() {
    this.onSubmit$.next(false);
    this.wbsFacade.isCreateWbsTagPopupVisible.set(false);
    this.wbsFacade.categoryWbsTagId.set('');
    this.currentBreakdown = null;
    this.newWbsTagForm.reset();
  }

  onShown() {
    this.tagNameInput.nativeElement.focus();
  }

  onTextChanged() {
    this.onSubmit$.next(false);
  }

  onSubmitWbsForm() {
    this.onSubmit$.next(true);

    const tagName = this.newWbsTagForm.value.tagName?.trim();
    if (this.newWbsTagForm.invalid || this.whitespaceValidator(tagName) || this.wbsAlreadyExists(tagName)) {
      return;
    }
    const wbsNode: WbsNode = {
      id: Guid.create().toString(),
      nodeName: tagName,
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

  private whitespaceValidator(tagName: string): boolean {
    if (tagName.trim().length === 0) {
      this.newWbsTagForm.controls.tagName.setErrors({ required: true });
      return true;
    } else {
      this.newWbsTagForm.controls.tagName.setErrors(null);
      return false;
    }
  }

  private wbsAlreadyExists(tagName: string): boolean {
    const wbsTagNamesForCurrentTree = this.wbsFacade.wbsNodes()
      .filter((tag) => tag.treeId === this.currentBreakdown.categoryId)
      .map((tag) => tag.nodeName);

    if (wbsTagNamesForCurrentTree.includes(tagName)) {
      this.newWbsTagForm.controls.tagName.setErrors({ existingWbs: true });
      return true;
    } else {
      this.newWbsTagForm.controls.tagName.setErrors(null);
      return false;
    }
  }
}
