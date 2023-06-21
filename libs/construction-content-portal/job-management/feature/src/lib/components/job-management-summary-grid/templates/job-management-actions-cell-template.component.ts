import { Component } from '@angular/core';
import { ActionItem } from '@hcworkspace/construction-content-portal/job-management/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-job-management-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <dx-drop-down-button
        id="actionsDropdown"
        class="action-btn"
        icon="/assets/images/download-btn.svg"
        [items]="actionItems"
        itemTemplate="dataItems"
        [showArrowIcon]="false"
        [useItemTextAsTitle]="false"
        (onItemClick)="onItemClick()"
        [attr.data-test-field]="'actionButton'"
      >
        <dxo-drop-down-options [wrapperAttr]="{ id: 'jobManagementActionOptionsWrapper' }"></dxo-drop-down-options>
        <div *dxTemplate="let item of 'dataItems'" class="job-management-action-btn-options">
          <div class="fx-layout-row">
            <div class="item-icon">
              <img id="jobManagementActionItemIcon" [src]="item.icon" [attr.data-test-field]="'actionItemIcon'" />
            </div>
            <div id="jobManagementActionItemName" class="item-name" [attr.data-test-field]="'actionItemName'">
              {{ item.name }}
            </div>
          </div>
        </div>
      </dx-drop-down-button>
    </div>
  `,
})
export class JobManagementActionsCellTemplateComponent {
  private readonly translationBaseSelector = 'jobManagement';
  public actionItems: ActionItem[] = [];

  constructor(private translocoService: TranslocoService, private toastService: MepToastService) {}

  ngOnInit() {
    this.assignActionItems();
  }

  public getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  public onItemClick() {
    const message: string = this.getTranslatedValue(this.translationBaseSelector + '.fileDownload');
    this.toastService.success(message, 'jobManagementFileDownloadToastSuccess');

    // Downloading some sample file until backend is ready
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  private assignActionItems() {
    this.actionItems = [
      {
        id: 1,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadText'),
        icon: '/assets/images/download-excel.svg',
      },
      {
        id: 2,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadWord'),
        icon: '/assets/images/download-excel.svg',
      },
      {
        id: 3,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadExcel'),
        icon: '/assets/images/download-excel.svg',
      },
    ];
  }
}
