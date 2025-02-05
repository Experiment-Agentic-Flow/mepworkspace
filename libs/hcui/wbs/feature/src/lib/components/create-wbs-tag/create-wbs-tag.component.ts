import { CommonModule } from '@angular/common';
import { Component, computed, inject, ViewChild, ElementRef, OnInit, effect, OnDestroy } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@Component({
  selector: 'mep-create-wbs-tag',
  standalone: true,
  imports: [CommonModule, FormsModule, DxPopupModule, DxTemplateModule, TranslocoModule, NgSelectModule, ReactiveFormsModule, SharedLegacyUiModule],
  templateUrl: './create-wbs-tag.component.html',
  styleUrl: './create-wbs-tag.component.scss',
})
export class CreateWbsTagComponent implements OnInit, OnDestroy {
  private wbsFacade = inject(WbsFacade);
  visible = computed(() => this.wbsFacade.isCreateWbsTagPopupVisible());

  newWbsTagForm: FormGroup<{
    tagName: FormControl<string>;
  }>;
  currentBreakdown: { id: string; name: string };
  availableBreakdowns: { id: string; name: string }[];
  @ViewChild('tagName') tagNameInput: ElementRef;

  constructor(private translocoService: TranslocoService) {
    this.newWbsTagForm = new FormGroup({
      tagName: new FormControl(''),
    });

    effect(() => {
      const categoryName = this.wbsFacade.categoryWbsTagName();

      if (categoryName == "Work Breakdown") {
        const workBreakdown = this.translocoService.translate(
          'hcuiWbsFeature.newWbsTag.workBreakdown1'
        );
        this.availableBreakdowns = [{ id: categoryName, name: workBreakdown }]
      }

      this.currentBreakdown = this.availableBreakdowns.find(
        (breakdown) => breakdown.id.toLocaleLowerCase() === categoryName?.toLocaleLowerCase());

    });
  }



  ngOnInit() {
    this.initializeBreakdowns();
  }

  initializeBreakdowns(): void {
    const system = this.translocoService.translate(
      'hcuiWbsFeature.newWbsTag.workBreakdown2'
    );
    const phase = this.translocoService.translate(
      'hcuiWbsFeature.newWbsTag.workBreakdown3'
    );
    const area = this.translocoService.translate(
      'hcuiWbsFeature.newWbsTag.workBreakdown4'
    );

    this.availableBreakdowns = [
      { id: 'workBreakdown4', name: area },
      { id: 'workBreakdown3', name: phase },
      { id: 'workBreakdown2', name: system }
    ];
  }

  ngOnDestroy(): void {
    this.currentBreakdown = null;
    this.newWbsTagForm.reset();
  }

  closePopUp() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(false);
    this.wbsFacade.categoryWbsTagName.set('');
    this.ngOnDestroy();
  }

  onShown() {
    this.tagNameInput.nativeElement.focus();
  }
}
