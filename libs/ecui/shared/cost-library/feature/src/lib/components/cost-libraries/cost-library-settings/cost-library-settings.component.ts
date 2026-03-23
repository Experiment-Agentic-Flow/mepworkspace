import {
  Component,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  ViewChild,
  AfterViewChecked,
  OnChanges,
  OnInit,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { LibraryData as LibraryDataVM, LibraryDataDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostCenter as CostCenterVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService, CostCenterDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryCreationComponentConsts,
  CostLibraryNameValidator,
} from '../createcostlibrary/createcostlibrary.component';
import { CostCenterService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import {
  KeyboardEventKey,
  BsConfirmModalComponent,
  ConfirmModalData,
  BsSimpleModalComponent,
  TextInputLogic,
  TextInputValidator,
  BaseModalData,
  CostCenterErrorCodes,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  TextInputComponent,
  TitleBarService,
  TitleBarMode,
} from '@hcworkspace/ecui/ui-common';
import { HashMap, TranslocoService } from '@jsverse/transloco';
import { Router } from '@angular/router';
import { FieldUtils, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { Subject, takeUntil } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

enum ModalOps {
  priceEnabled = 'priceEnabled',
  removeCenter = 'removeCenter',
  removeWbs = 'removeWbs',
}

/**
 * Settings panel for Cost Libraries.
 */
@Component({
  selector: "cost-library-settings",
  templateUrl: "./cost-library-settings.component.html",
  styleUrls: ["./cost-library-settings.component.css"],
  standalone: false
})
export class CostLibrarySettingsComponent implements AfterViewChecked, OnChanges, OnInit {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;
  @ViewChild('simpleModal', { static: true }) simpleModal: BsSimpleModalComponent;
  @ViewChild('libraryName') libraryName: TextInputComponent;

  @Input() library: LibraryDataVM;
  @Output() libraryUpdated = new EventEmitter<{ library: LibraryDataDto; fieldName: string; extra?: any }>();
  @Output() costCenterRemoved = new EventEmitter<string>();
  @Output() costCenterRenamed = new EventEmitter<CostCenterDto>();
  @Output() wbsHierarchyRemoved = new EventEmitter<string>();
  @Output() showLoader = new EventEmitter<boolean>();

  consts = CostLibraryCreationComponentConsts;
  readonly name = new TextInputLogic();
  focusHelper = new FocusHelper();
  // CC chip removal
  private centerToRemove: CostCenterVM;
  // WBS chip removal
  private wbsHierarchyToRemove: WbsHierarchy;
  // Modal handlers
  private confirmWhat: ModalOps;
  // Rename cost center
  maxCostCenterNameLength = CostCenterDto.constraints.name.maxLength;
  editingCenterId: string;
  readonly centerName = new TextInputLogic();
  showSpace = false;
  nameBackUp = '';

  private updating = false;
  private unsubscribe = new Subject<void>();

  enableCostCenters = false;

  get hasCostCenters() {
    return this.library && this.library.costCenters && this.library.costCenters.length > 0;
  }

  private idNameLibs: { [id: string]: string } = {};

  get wbsHierarchies(): WbsHierarchy[] {
    return this.library.wbsHierarchies;
  }

  get costCenters(): CostCenterVM[] {
    return this.library.costCenters;
  }

  get toolTipLibraryName() {
    return this.name.hasValue ? this.name.value : '';
  }

  constructor(
    private readonly service: CostLibraryService,
    private costCenterService: CostCenterService,
    private translation: TranslocoService,
    private titleBarService: TitleBarService,      
    private readonly _snackbarService: SnackbarService,
    private router: Router,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();

    this.centerName.validatorKey = () => this.validateCenterNameKey(this.centerName);
    this.centerName.validatorBlur = () => this.validateCenterRenameBlur();

    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
        if (flagLoaded && data != undefined) {
          this.enableCostCenters = data.Twine_CostCenters ?? false;
        }
      });
    });
  }

  public translate(key: string, params?: HashMap): string {
    return this.translation.translate('costLibrarySetting.' + key, params);
  }

  ngOnInit() {
    this.service.get().subscribe(
      (data: any[]) => {
        for (let i = 0; i < data.length; i++) {
          this.idNameLibs[data[i].id] = data[i].name;
        }
      },
      (error) => {
        console.log('Error getting cost libraries', error);
        if (error) {
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.getCostLibraryData'),
            SnackbarEntryMessageType.Error,
            SnackbarEntryActionType.None,
            undefined
          );
        }
      }
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.library && changes.library.currentValue && changes.library.currentValue.name) {
      this.name.setInitialValue(changes.library.currentValue.name);
      this.nameBackUp = changes.library.currentValue.name;
    }
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  beginEdit() {
    this.name.focused = true;
    // this.focusHelper.requestFocusOnId('name-');
    setTimeout(() => {
      if (this.libraryName != undefined && this.libraryName.input && this.libraryName.input.nativeElement) {
        if(this.libraryName.input.nativeElement.setSelectionRange) {
          const len = this.libraryName.input.nativeElement.value.length;
          this.libraryName.input.nativeElement.setSelectionRange(len, len);
          this.libraryName.input.nativeElement.focus();
        }
      }
    });
  }

  onKeyUpEdit(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.beginEdit();
    }
  }

  validateNameKey(): boolean {
    return CostLibraryNameValidator.validateKey(this.name);
  }

  validateNameBlur(): boolean {
    if (!this.name.hasChanges) {
      return true;
    }
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    // TODO: Revisit trimming in validateKey when adjusting validation order
    const value = this.name.value.trim();
    // Set it back
    this.name.value = value;

    if (value.length > 0 && value.length < CostLibraryCreationComponentConsts.minLengths.costLibraryName) {
      this.name.errorCode = 'fieldMustBeMoreChars';
      this.name.errorArgs = { minLength: CostLibraryCreationComponentConsts.minLengths.costLibraryName };
      return false;
    }

    let nameInUse = false;
    if (this.idNameLibs && this.name.dirty) {
      for (const id in this.idNameLibs) {
        if (id !== this.library.id && FieldUtils.sameLocaleLowerCase(this.idNameLibs[id].trim(), value)) {
          nameInUse = true;
          break;
        }
      }
      this.name.errorCode = nameInUse ? 'costLibraryAlreadyExists' : '';
    }

    return !nameInUse;
  }

  changeName() {
    if (!this.name.hasError  && (this.name.hasChanges || this.name.value !== this.nameBackUp)) {
      const patch = new JsonPatch();
      patch.replace('/name', this.name.value.trim());

      const self = this;
      this.service.update(this.library.id, patch).subscribe(
        (data: LibraryDataDto) => {
          self.idNameLibs[this.library.id] = data.name;
          self.libraryUpdated.emit({ library: data, fieldName: 'name' });
          this.nameBackUp = data.name;

          if (this.titleBarService.titleBarMode === TitleBarMode.CostLibrary)
            this.titleBarService.updateTitleBarItemName(data.id, data.name);    
        },
        (error) => {
          if (error.status === 409) {
            this.name.focused = true;
            this.name.errorCode = 'costLibraryAlreadyExists';
          } else {
            console.log('Error updating name', error);
            if (error) {
              this.showSnackbar(
                this.translation.translate('errorMessageForServiceFailures.updatingName'),
                SnackbarEntryMessageType.Error,
                SnackbarEntryActionType.None,
                undefined
              );
            }
          }
        }
      );
    }
  }

  toggleOnline() {
    const patch = new JsonPatch();
    patch.replace('/isOnline', !this.library.isOnline);

    this.service.update(this.library.id, patch).subscribe(
      (data: LibraryDataDto) => {
        this.libraryUpdated.emit({ library: data, fieldName: 'isOnline' });
        if (data.isOnline) {
          this.showSnackbar(
            this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOnline'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.None,            
            undefined
          );
        }
        if (!data.isOnline) {
          this.showSnackbar(
            this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOffline'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.None,            
            undefined
          );
        }
      },
      (error) => {
        console.log('Error updating isOnline', error);
        if (error) {
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.updatingOnline'),
            SnackbarEntryMessageType.Error,
            SnackbarEntryActionType.None,            
            undefined
          );
        }
      }
    );
  }

  onKeyUpOnline(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.toggleOnline();
    }
  }

  // Snackbar stuff
  public showSnackbar(messageId: string, messageType:SnackbarEntryMessageType, actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(
      'Cost library',
      messageType,
      messageId,
      SnackbarEntryActionType.None
    );
  }

  // Multi-pricing
  onKeyUpPricing(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.togglePricing();
    }
  }

  togglePricing() {
    if (this.library.costCenters.length === 0) {
      // Enable
      this.showPricingEnabledPopup();
    } else {
      // Disable - User must remove all CC to achieve this
      if (this.library.costCenters.length > 0) {
        this.showCantDisableModal();
      }
    }
  }

  // Input CC name for creating chip
  private showPricingEnabledPopup() {
    this.confirmWhat = ModalOps.priceEnabled;

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translate('priceEnabled_title');
    data.paragraphs = [this.translate('priceEnabled_para1'), this.translate('priceEnabled_para2')];

    data.inputLabel = this.translate('priceEnabled_label');
    data.validatorKey = (logic: any) => this.validateCenterNameKey(logic);
    data.validatorBlur = (logic: any) => this.validateCenterNameBlur(logic);
    data.inputLength = CostCenterDto.constraints.name.maxLength + 1;

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private centerNameUsed(fromCancel: boolean) {
    if (fromCancel) {
      // Turn off the on look
      const input = document.getElementById('togglePricingSwitch') as HTMLInputElement;
      if (input !== undefined && input.checked) {
        input.checked = false;
      }
    }
  }

  validateCenterNameKey(logic: any) {
    if (logic.value.length > CostCenterDto.constraints.name.maxLength) {
      logic.errorCode = 'fieldMustBeFewerChars';
      logic.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
      return false;
    }
    logic.errorCode = '';
    return true;
  }

  validateCenterNameBlur(logic: any): boolean {
    if (logic.value.length > CostCenterDto.constraints.name.maxLength) {
      logic.errorCode = 'fieldMustBeFewerChars';
      logic.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
      return false;
    }
    logic.errorCode = '';
    return true;
  }

  private useCenterName() {
    this.libraryUpdated.emit({ library: undefined, fieldName: 'costCenters', extra: this.confirmModal.value });
    this.centerNameUsed(false);
  }

  // Warning for disabling pricing
  private showCantDisableModal() {
    const data = new BaseModalData();
    data.modalClass = 'modal-lg';
    data.width = '560px';

    data.title = this.translate('cantDisableModal_title');
    data.paragraphs = [this.translate('cantDisableModal_para1'), this.translate('cantDisableModal_para2')];

    data.okText = this.translation.translate('ok');

    this.simpleModal.init(data);
    this.simpleModal.show();
  }

  cantDisableWarned() {
    // Turn off the off look
    const input = document.getElementById('togglePricingSwitch') as HTMLInputElement;
    if (input !== undefined && !input.checked) {
      input.checked = true;
    }
  }

  onRemoveCostCenter(center: CostCenterVM) {
    if (this.centerName.hasError) {
      // Don't popup if rename has error
      return;
    }

    this.centerToRemove = center;
    if (this.library.costCenters.length >= 2) {
      this.showRemoveCenterPopup();
      return;
    }
    this.showRemoveLastCenterPopup();
  }

  private showRemoveCenterPopup() {
    this.confirmWhat = ModalOps.removeCenter;

    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '520px';

    data.title = this.translate('removeCenter_title');
    data.paragraphs = [this.translate('removeCenter_para1')];

    data.inputLabel = this.translate('removeCenter_label');
    data.confirmText = FieldUtils.toLocaleLowerCase(this.translate('removeCenter_remove'));

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translate('removeCenter_remove');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private showRemoveLastCenterPopup() {
    this.confirmWhat = ModalOps.removeCenter;

    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '620px';

    data.title = this.translate('removeLastCenter_title');
    data.paragraphs = [this.translate('removeLastCenter_para1')];

    data.inputLabel = this.translate('removeCenter_label');
    data.confirmText = FieldUtils.toLocaleLowerCase(this.translate('removeCenter_remove'));

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private clearCenterToRemove() {
    this.centerToRemove = undefined;
  }

  private removeCostCenter() {
    this.costCenterRemoved.emit(this.centerToRemove.id);
    this.clearCenterToRemove();
  }

  onRemoveWbsHierarchy(wbsHierarchy: WbsHierarchy) {
    this.wbsHierarchyToRemove = wbsHierarchy;

    this.confirmWhat = ModalOps.removeWbs;

    const data = new ConfirmModalData();
    data.width = '400px';

    data.title = this.translate('removeWbs_title');
    data.paragraphs = [this.translate('removeWbs_para1')];

    data.inputLabel = this.translate('removeCenter_label');
    data.confirmText = FieldUtils.toLocaleLowerCase(this.translate('removeCenter_remove'));

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translate('removeCenter_remove');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private removeWbsHierarchy() {
    this.wbsHierarchyRemoved.emit(this.wbsHierarchyToRemove.id);
    this.clearWbsHierarchyToRemove();
  }

  private clearWbsHierarchyToRemove() {
    this.wbsHierarchyToRemove = undefined;
  }

  confirmOk() {
    switch (this.confirmWhat) {
      case ModalOps.priceEnabled:
        this.useCenterName();
        break;
      case ModalOps.removeCenter:
        this.removeCostCenter();
        break;
      case ModalOps.removeWbs:
        this.removeWbsHierarchy();
        break;
    }

    this.confirmWhat = undefined;
  }

  confirmCancel() {
    switch (this.confirmWhat) {
      case ModalOps.priceEnabled:
        this.centerNameUsed(true);
        break;
      case ModalOps.removeCenter:
        this.clearCenterToRemove();
        break;
      case ModalOps.removeWbs:
        this.clearWbsHierarchyToRemove();
        break;
    }

    this.confirmWhat = undefined;
  }

  onSidePanelClose() {
    if (this.name.hasError) {
      this.name.revertToOriginal();
      if (this.nameBackUp !== this.name.value) {
        //assigning the pervious value when the api returns duplicate CL error
        this.name.value = this.nameBackUp;
      }
    }
    if (this.centerName.hasError) {
      this.centerName.revertToOriginal();
    }
    this.editingCenterId = undefined;
    this.updating = false;
  }

  validateCenterRenameBlur(): boolean {
    if (!this.centerName.hasValue) {
      this.centerName.errorCode = 'fieldIsRequired';
      this.showSpaceAndScrollDown(true);
      return false;
    }

    if (this.centerName.hasChanges) {
      this.centerName.value = this.centerName.value.trim();
      if (this.centerName.value.length > CostCenterDto.constraints.name.maxLength) {
        this.centerName.errorCode = 'fieldMustBeFewerChars';
        this.centerName.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
        this.showSpaceAndScrollDown(true);
        return false;
      }
      const ln = FieldUtils.toLocaleLowerCase(this.centerName.value);
      if (this.library.costCenters.some((p) => p.id !== this.editingCenterId && FieldUtils.toLocaleLowerCase(p.name) === ln)) {
        this.centerName.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        this.showSpaceAndScrollDown(true);
        return false;
      }
    }
    this.showSpaceAndScrollDown(false);
    return true;
  }

  showSpaceAndScrollDown(value: boolean) {
    this.showSpace = value;
    setTimeout(() => {
      if (value) {
        const panel = document.getElementById('panel-content');
        if (panel && Object.keys(panel).length > 0) {
          panel.scrollTop = panel.scrollHeight;
        }
      }
    }, 0);
  }

  onDoubleClick(center: CostCenterVM) {
    if (this.centerName.hasError) {
      return;
    }

    this.editingCenterId = center.id;
    this.centerName.setInitialValue(center.name);
    setTimeout(() => {
      const elem = document.getElementById('center-editor');
      if (elem) {
        elem.focus();
      }
    }, 250);
  }

  onEditorFocusOut() {
    if (!this.updating && !this.centerName.hasError && !this.centerName.hasChanges) {
      this.editingCenterId = undefined;
    }
  }

  applyChanges() {
    // Focus on side panel so that it won't close prematurely upon hitting Enter
    // No need to focus panel,it works fine while hitting enter
    // const elem = document.getElementById('panel');
    // if (elem) elem.focus();
    if (this.updating || this.centerName.hasError) {
      return;
    }
    // Turn it on to avoid calling applyChanges and onEditorFocusOut twice
    this.updating = true;

    if (!this.centerName.hasChanges) {
      this.updating = false;
      return true;
    }

    const patch = new JsonPatch();
    patch.replace('name', this.centerName.value);
    this.showLoader.emit(true);
    this.costCenterService.update(this.editingCenterId, patch).subscribe(
      (data: CostCenterDto) => {
        this.showLoader.emit(false);
        this.costCenterRenamed.emit(data);
        this.editingCenterId = undefined;
        this.updating = false;
      },
      (error: HttpErrorResponse) => {
        this.showLoader.emit(false);
        this.updating = false;
        if (error.status === 409) {
          this.centerName.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        } else {
          console.log('Error updating cost center name', error);
        }
      }
    );
  }
}
