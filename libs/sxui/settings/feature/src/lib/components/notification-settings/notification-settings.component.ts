import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { CorrespondenceGrid, ForceOption, ProcessingOption } from '@hcworkspace/sxui/settings/model';
import { DxTreeViewComponent } from 'devextreme-angular';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { take } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-notification-settings',
  templateUrl: './notification-settings.component.html',
  styleUrls: ['./notification-settings.component.scss'],
  standalone: false,
})
export class NotificationSettingsComponent implements OnDestroy {
  processingOptions: ProcessingOption[] = mockData.processingOptionsData;
  forceOptions: ForceOption[] = mockData.forceOptionsData;
  correspondenceDataSource: DataSource;
  correspondenceGridData: CorrespondenceGrid[] = mockData.correspondenceTableData;
  selectedProcessingOptions: any = [];
  selectedForceOptions: any = [];
  isUseParentChecked: boolean = false;

  @Output() onResetBtnClick = new EventEmitter();
  @ViewChild('ProcessingOptionView') ProcessingOptionView: DxTreeViewComponent;
  @ViewChild('ForceOptionView') ForceOptionView: DxTreeViewComponent;
  private readonly translationBaseSelector = 'settings.settings';

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService
  ) {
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
    const result = this.dialogService.cancelWarningConfirmation();
    result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
      if (dialogResult) {
        this.onConfirmReset();
      }
    });
  }

  onConfirmReset() {
    this.correspondenceGridData.forEach((data) => {
      data.selectedContacts = [];
      data.contactList = [];
    });
    this.onHeaderToggleSwitchClick(false);
    this.loadCorrespondenceGrid();
    this.isUseParentChecked = false;
    this.selectedProcessingOptions = [];
    this.selectedForceOptions = [];
  }

  checkDisabled() {
    return this.isUseParentChecked;
  }

  onUseParentValueChange(event) {
    this.isUseParentChecked = event.value;
    this.selectedProcessingOptions = [];
    this.selectedForceOptions = [];
  }

  onProcessingOptionValueChange(event) {
    this.selectedProcessingOptions = event.component.getSelectedNodeKeys();
  }

  onForceOptionValueChange(event) {
    this.selectedForceOptions = event.component.getSelectedNodeKeys();
  }

  onProcessingOptionChange(event) {
    this.updateProcessingOption(this.ProcessingOptionView.instance, event);
  }

  updateProcessingOption(ProcessingOptionView, event) {
    if (this.selectedProcessingOptions?.length && event.value != null) {
      this.selectedProcessingOptions.forEach((value) => {
        ProcessingOptionView.selectItem(value);
      });
    } else {
      this.selectedProcessingOptions = [];
      ProcessingOptionView.unselectAll();
    }
  }

  onForceOptionChange(event) {
    this.updateForceOption(this.ForceOptionView.instance, event);
  }

  updateForceOption(forceOptionView, event) {
    if (this.selectedForceOptions?.length && event.value != null) {
      this.selectedForceOptions.forEach((value) => {
        forceOptionView.selectItem(value);
      });
    } else {
      this.selectedForceOptions = [];
      forceOptionView.unselectAll();
    }
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onSaveBtnClick() {
    const message: string = this.getTranslatedValue(this.translationBaseSelector + '.settingsSavedSuccessfully');
    this.toastService.success(message, 'notificationSettingsToastSuccess');
  }

  ngOnDestroy(): void {
    this.onConfirmReset();
  }
}
