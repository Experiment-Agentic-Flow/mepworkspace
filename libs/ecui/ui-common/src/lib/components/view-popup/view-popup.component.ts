import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { ViewInfo, ViewInfoType, ViewOperationData, ViewInfoOperations, ViewInfoKeys } from '../../view/view-info';
import { ViewColumnInfo } from '../../view/view-column-info';
import { TextInputLogic, TextInputValidator } from '../../components/textinput/logic/text-input-logic';
import { DropdownItem } from '../../components/bs-dropdown/base-dropdown/dropdown-item';
import { MoreKeys } from '../../components/more-menu/more-menu.component';
import { KeyboardEventKey } from '../../components/common/keyboard';
import { FieldFormat, FieldUtils } from '@hcworkspace/ecui/utils-common';

import { TextInputComponent } from '../textinput/textinput.component';
import { FormsModule } from '@angular/forms';
import { ClickOnEnterDirective } from '@hcworkspace/ecui/utils-common';
import { InputLabelComponent } from '../input-label/input-label.component';
import { BsComboBoxComponent } from '../bs-combobox/bs-combobox.component';
import { PrimaryButtonComponent } from '../buttons/primary-button/primary-button.component';

@Component({
  selector: 'view-popup',
  templateUrl: './view-popup.component.html',
  styleUrls: ['../modals/bs-modal.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslocoDirective,
    TextInputComponent,
    FormsModule,
    ClickOnEnterDirective,
    InputLabelComponent,
    BsComboBoxComponent,
    PrimaryButtonComponent,
  ],
})
export class ViewPopupComponent {
  consts = {
    name: { minLength: ViewInfo.constraints.name.minLength, maxLength: ViewInfo.constraints.name.maxLength },
  };

  @Input() id: string;
  @Input() projectId: string;
  @Input() getCopyOfName: (name: string) => string;
  @Output() close = new EventEmitter<ViewOperationData>();

  private selectedViewType: ViewInfoType = ViewInfoType.User;

  public selectedFormatTypeId = '';
  public selectedFormatDecimalId = '';
  public selectedFormatAlignmentId = '';

  operation: string;
  private view: ViewInfo;
  readonly name = new TextInputLogic();
  views: ViewInfo[];
  columnInfo: ViewColumnInfo;
  columnFormat: FieldFormat;

  title: string;
  placeholder: string;
  inputLabel: string;
  fieldDisplayName: string;
  fieldDisplayNameLabel: string;

  maxLengthInputText: number = ViewInfo.constraints.name.maxLength;

  // Try to use 2 buttons but make their texts configurable
  showOkButton = true;
  showCancelButton = true;
  //showYesButton = false;
  //showNoButton = false;

  okText = 'Ok';
  cancelText = 'Cancel';
  deleteText: string;
  para1: string;
  para2: string;

  types: DropdownItem[] = [];
  yesReplace = false;
  replacingId: string;

  columnInfoAlign: string;

  constructor(public translation: TranslocoService /*, public readonly transition: Transition*/) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();

    // TODO: Enterprise/Company type in future
    [
      { type: ViewInfoType.User, key: 'userDefinedViews', icon: 'user' },
      { type: ViewInfoType.Project, key: 'projectViews', icon: 'folder_project' },
    ].forEach((tuple) => {
      const di = new DropdownItem(this.translation.translate('estimates.viewManager.' + tuple.key));
      di.key = tuple.type;
      di.icon = tuple.icon;
      this.types.push(di);
    });
  }

  static copyView(source: ViewInfo, target: ViewInfo): ViewInfo {
    // Back up
    const oldName = target.name;
    const oldId = target.id;
    const oldType = target.type;

    target = ViewInfo.deepCloneNoTransient(source);

    // Restore
    target.name = oldName;
    target.id = oldId;
    target.type = oldType;

    return target;
  }

  translate(key: string, params?: Record<string, unknown>): string {
    return this.translation.translate('view.viewPopup.' + key, params);
  }

  init(operation: string, view: ViewInfo, views: ViewInfo[], columnIndex = -1) {
    this.operation = operation;

    this.columnInfo = columnIndex >= 0 && columnIndex < view.columns.length ? view.columns[columnIndex] : undefined;

    this.view = view;
    this.views = views;
    this.name.errorCode = '';
    this.name.errorArgs = undefined;

    this.inputLabel = '';
    if (operation === ViewInfoOperations.SaveAs) {
      this.inputLabel = this.translate('viewName');
    }

    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate(operation !== MoreKeys.Delete ? 'view.viewManager.save' : 'ok');

    this.yesReplace = false;
    this.replacingId = undefined;

    // TODO: Use user's role, estimate's project and project permissions to hide types that user can't use
    this.types[0].text = this.translation.translate('estimates.viewManager.userDefinedViews');
    this.types[1].text = this.translation.translate('estimates.viewManager.projectViews');
    this.types[1].visible = !!this.projectId;

    switch (operation) {
      case ViewInfoOperations.Rename:
      case ViewInfoOperations.SaveAs:
        this.title = this.translate(operation === ViewInfoOperations.Rename ? 'titleRename' : 'titleSaveAs');
        this.placeholder = this.translate('viewName');
        this.name.setInitialValue(view.name);
        break;
      case MoreKeys.Duplicate:
        this.title = this.translate('titleDuplicate');
        this.placeholder = this.translate('viewName');
        const newName = this.getCopyOfName
          ? this.getCopyOfName(view.name)
          : `${view.name} (${this.translate('duplicate')})`;
        this.name.setInitialValue(newName);
        break;
      case MoreKeys.Delete:
        this.title = this.translate('titleDelete');
        this.placeholder = '';
        this.name.setInitialValue('');

        this.deleteText = FieldUtils.toLocaleLowerCase(this.translation.translate('delete'));
        this.para1 = this.translation.translate('view.viewPopup.deleteP1', { name: view.name });
        this.para2 = this.translation.translate('view.viewPopup.deleteP2', { text: this.deleteText });
        break;
    }

    setTimeout(() => {
      const elem = document.getElementById(`${this.id}-input`);
      if (elem) {
        elem.focus();
      }
    }, 0);
  }

  get toolTipViewName() {
    return this.name.hasValue ? this.name.value : '';
  }

  get showTextInput(): boolean {
    return true;
  }

  get showParagraphs(): boolean {
    return this.operation === MoreKeys.Delete;
  }

  get showViewTypeComboBox(): boolean {
    return this.operation !== MoreKeys.Delete;
  }

  get disableViewTypeComboBox(): boolean {
    return this.showViewTypeComboBox && this.operation === 'rename';
  }

  get okDisabled(): boolean {
    if (this.operation === MoreKeys.Delete) {
      return !FieldUtils.sameLocaleLowerCase(this.name.value.trim(), this.deleteText);
    }
    if (this.operation !== ViewInfoOperations.SaveAs) {
      return (
        this.name.hasError ||
        !this.name.hasValue ||
        (this.operation === ViewInfoOperations.Rename && this.name.hasValue && this.name.value === this.view.name)
      );
    }
    if (this.replacingId && this.yesReplace) {
      return false;
    }

    return !!this.name.errorArgs || this.name.hasError || !this.name.hasValue;
  }

  onOk() {
    if (this.operation === ViewInfoOperations.SaveAs) {
      if (!this.checkNames(FieldUtils.toLocaleLowerCase(this.name.value)) && !this.yesReplace) {
        return;
      }
    } else if (this.operation === MoreKeys.Duplicate) {
      if (!this.checkNames(FieldUtils.toLocaleLowerCase(this.name.value))) {
        return;
      }
    }

    const vpd = new ViewOperationData(this.operation);
    vpd.view = this.view;

    switch (this.operation) {
      case MoreKeys.Delete:
        this.views.remove(this.view);
        break;
      case ViewInfoOperations.Rename:
        this.view.name = this.name.value;
        break;

      case MoreKeys.Duplicate:
        vpd.clone = this.cloneViewAndCopyValues(this.view, { name: this.name.value, type: this.selectedViewType });
        // if moved from the special home into user, ItemTotalsByWbs views lose their status
        if (vpd.clone.key == ViewInfoKeys.ItemTotalsByWbs) {
          vpd.clone.key = '';
        }

        // Add it to the list
        this.views.push(vpd.clone);
        break;
      case ViewInfoOperations.SaveAs:
        // Change TV, SaveAs UV (changing UV uses same logic but w/ UV instead)
        // a) No  replace -> Add -> Steps: clear TV.edited, clone TV as UV, add UV, reset TV
        // b) Yes replace -> Upd -> Steps: clear TV.edited, clone TV as UV, replace UV0 w/ UV, reset TV
        // Test Cases:
        // Takeoff view has columns: TQ, Unit (Un), LP, LUC
        // 1. Remove TQ from Takeoff and save as User1 -> columns: Un, LP, LUC; Takeoff should be restored
        // 2. Remove Un from Takeoff and save as User2 -> columns: TQ, LP, LUC; Takeoff should be restored
        // 3. Remove LP from User2 and save as User1 -> columns: TQ, LUC; User2 should be restored

        if (!this.yesReplace) {
          // Clone and add
          vpd.clone = this.cloneViewAndCopyValues(this.view, { name: this.name.value, type: this.selectedViewType });
          // if moved from the special home into user, ItemTotalsByWbs views lose their status
          if (vpd.clone.key == ViewInfoKeys.ItemTotalsByWbs) {
            vpd.clone.key = '';
          }

          this.views.push(vpd.clone);
        } else {
          // Find and copy
          const index = this.views.findIndex((uv) => uv.id === this.replacingId);
          this.views[index] = vpd.clone = ViewPopupComponent.copyView(this.view, this.views[index]);
          this.views[index].name = vpd.clone.name = this.name.value;
        }

        // Clear since it's cloned/copied
        vpd.clone.changedByUser = false;
        break;
    }
    //For update the last modified date
    //this.transition.updateMepEstimatePayload();
    this.close.emit(vpd);
  }

  onCancel() {
    this.close.emit(undefined);
    this.selectedFormatAlignmentId = '';
  }

  viewTypeChanged(key: string) {
    this.selectedViewType =
      key === 'User' ? ViewInfoType.User : key === 'Project' ? ViewInfoType.Project : ViewInfoType.Company;

    if (
      this.operation === ViewInfoOperations.SaveAs ||
      this.operation === MoreKeys.Duplicate ||
      this.operation === ViewInfoOperations.Rename
    ) {
      this.name.errorCode = '';
      this.name.errorArgs = undefined;
      this.checkNames(FieldUtils.toLocaleLowerCase(this.name.value));
    }
  }

  validateNameKey(): boolean {
    if (this.operation === MoreKeys.Delete) {
      return true;
    }

    if (!TextInputValidator.validateMaxLength(this.name, this.consts.name.maxLength)) {
      return false;
    }

    if (
      this.operation === ViewInfoOperations.SaveAs ||
      this.operation === MoreKeys.Duplicate ||
      this.operation === ViewInfoOperations.Rename
    ) {
      // if (!this.checkNames(this.name.value.toLocaleLowerCase())) {
      //   return false;
      // }
      if (this.operation === ViewInfoOperations.SaveAs) {
        this.name.errorArgs = undefined;
        this.replacingId = undefined;
        this.yesReplace = false;
      }
    }
    return TextInputValidator.clearErrorCode(this.name);
  }

  validateNameBlur(): boolean {
    if (this.operation === MoreKeys.Delete) {
      return true;
    }

    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    if (
      this.operation === ViewInfoOperations.SaveAs ||
      this.operation === MoreKeys.Duplicate ||
      this.operation === ViewInfoOperations.Rename
    ) {
      if (this.name.hasChanges && !this.checkNames(FieldUtils.toLocaleLowerCase(this.name.value))) {
        return false;
      }
      if (this.operation === ViewInfoOperations.SaveAs) {
        this.name.errorArgs = undefined;
        this.replacingId = undefined;
        this.yesReplace = false;
      }
    }

    this.name.value = this.name.value.trim();
    return true;
  }

  checkNames(ln: string): boolean {
    if (this.views) {
      // For now, view names are unique within each type
      const uviews = this.views.filter((uv) => uv.type === this.selectedViewType);
      const found =
        this.operation !== ViewInfoOperations.SaveAs && this.operation !== MoreKeys.Duplicate
          ? uviews.find((uv) => FieldUtils.toLocaleLowerCase(uv.name) === ln && uv.id !== this.view.id)
          : uviews.find((uv) => FieldUtils.toLocaleLowerCase(uv.name) === ln);

      if (found) {
        if (this.operation !== ViewInfoOperations.SaveAs) {
          this.name.errorCode = 'viewAlreadyExists';
        } else if (!this.replacingId) {
          this.name.errorCode = 'viewReplacePrompt';
          this.name.errorArgs = { name: this.name.value };
          this.replacingId = found.id;
        }
        return false;
      }
    }

    return true;
  }

  // Don't handle editingComplete in template since it may be fired up during focusout
  onKeyUpInput(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter && !this.okDisabled) {
      this.onOk();
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      this.onCancel();
    }
  }

  toggleReplace() {
    if (this.yesReplace) {
      // Turn off red alert
      this.name.errorCode = '';
    } else {
      this.name.errorCode = 'viewReplacePrompt';
    }
  }

  private cloneViewAndCopyValues(view: ViewInfo, values: object): ViewInfo {
    const clone = ViewInfo.deepCloneNoTransient(view);
    clone.id = Guid.create().toString();
    // Apply values
    Object.keys(values).forEach((key) => {
      if (clone.hasOwnProperty(key)) {
        clone[key] = values[key];
      }
    });

    if (this.selectedViewType === ViewInfoType.Project) {
      clone.group = this.projectId;
    } else if (clone.group) {
      clone.group = undefined;
    }
    return clone;
  }
}
