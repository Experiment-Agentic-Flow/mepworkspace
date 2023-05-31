import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { CorrespondenceGrid, ForceOption, ProcessingOption } from '@hcworkspace/sxui/settings/model';
import { DxTreeViewComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { ConfirmationPopupService } from '../../services/confirmation-popup.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-notification-settings',
  templateUrl: './notification-settings.component.html',
  styleUrls: ['./notification-settings.component.scss'],
})
export class NotificationSettingsComponent implements OnInit, OnDestroy {
  processingOptions: ProcessingOption[] = mockData.processingOptionsData;
  forceOptions: ForceOption[] = mockData.forceOptionsData;
  correspondenceDataSource: DataSource;
  correspondenceGridData: CorrespondenceGrid[] = mockData.correspondenceTableData;
  selectedProcessingOptions: any = [];
  selectedForceOptions: any = [];
  isUseParentChecked: boolean = false;

  @Output() onResetBtnClick = new EventEmitter();
  @ViewChild('ProcessingOptionView') ProcessingOptionView: DxTreeViewComponent;
  @ViewChild('forceOptionView') forceOptionView: DxTreeViewComponent;
  private readonly translationBaseSelector = 'settings.settings';

  constructor(private translocoService: TranslocoService, private toastService: MepToastService, private confirmationPopupService: ConfirmationPopupService) {
    this.loadCorrespondenceGrid();
  }

  loadCorrespondenceGrid() {
    this.correspondenceDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.correspondenceGridData,
      }),
    });
  }

  onHeaderToggleSwitchClick(value: boolean) {
    this.correspondenceGridData.forEach((data) => {
      data.typeValue = value;
    });
  }

  onCancelBtnClick() {
    const result = this.confirmationPopupService.showConfirmationDialog();
    result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
      if (dialogResult) {
        this.onConfirmReset();
      }
    });
  }

  onConfirmReset() {
    this.onHeaderToggleSwitchClick(false)
    this.loadCorrespondenceGrid();
    this.isUseParentChecked = false;
    this.selectedProcessingOptions = null;
    this.selectedForceOptions = null;
  }

  checkDisabled() {
    return this.isUseParentChecked;
  }

  onUseParentValueChange(event) {
    this.isUseParentChecked = event.value;
    this.selectedProcessingOptions = null;
    this.selectedForceOptions = null;
  }

  processingOptionsChange(event) {
    this.selectedProcessingOptions = event.component.getSelectedNodeKeys();
  }

  onForceOptionsValueChange(event) {
    this.selectedForceOptions = event.component.getSelectedNodeKeys();
  }

  onProcessingOptionsChange() {
    this.updateProcessingOptions(this.ProcessingOptionView.instance);
  }

  updateProcessingOptions(ProcessingOptionView) {
    if (!ProcessingOptionView) return;
    if (!this.selectedProcessingOptions) {
      ProcessingOptionView.unselectAll();
    }
    if (this.selectedProcessingOptions) {
      this.selectedProcessingOptions.forEach(((value) => {
        ProcessingOptionView.selectItem(value);
      }));
    }
  }

  onForceOptionsChange() {
    this.updateForceOptions(this.forceOptionView.instance);
  }

  updateForceOptions(forceOptionView) {
    if (!forceOptionView) return;
    if (!this.selectedForceOptions) {
      forceOptionView.unselectAll();
    }
    if (this.selectedForceOptions) {
      this.selectedForceOptions.forEach(((value) => {
        forceOptionView.selectItem(value);
      }));
    }
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onSaveBtnClick() {
    const message: string = this.getTranslatedValue(this.translationBaseSelector + '.notificationSettings');
    this.toastService.success(message, 'notificationSettingsToastSuccess');
  }

  ngOnInit(): void { };

  ngOnDestroy(): void {
    this.onConfirmReset();
  }
}
