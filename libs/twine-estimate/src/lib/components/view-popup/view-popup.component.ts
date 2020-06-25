import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Key } from '@grapecity/wijmo';
import { Guid } from 'guid-typescript';
import { TextInputLogic, TextInputValidator, MoreKeys, DropdownItem } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoType, ViewInfoKeys, ViewOperationData } from "../estimate/spreadsheet/view/ViewInfo";

@Component({
  selector: 'view-popup',
  templateUrl: './view-popup.component.html',
  styleUrls: [
    '../../../../../twine-libraries/src/lib/common/modals/bs-modal.css'
  ]
})
export class ViewPopupComponent {
  consts = {
    name: { minLength: ViewInfo.constraints.name.minLength, maxLength: ViewInfo.constraints.name.maxLength },
  };

  @Input() id: string;
  @Output() close = new EventEmitter<ViewOperationData>();

  operation: string;
  private view: ViewInfo;
  readonly name = new TextInputLogic();
  views: ViewInfo[];

  title: string;
  placeholder: string;
  inputLabel: string;
  okText: string = "OK";
  cancelText: string = "Cancel";
  delete: string;
  para1: string;
  para2: string;

  types: DropdownItem[] = [];
  yesReplace = false;
  replacingId: string;

  constructor(public translation: TranslocoService) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();

    // TODO: In future, project and enterprise types
    let di = new DropdownItem(this.translation.translate('estimates.viewManager.userDefinedViews'));
    di.key = ViewInfoType.User;
    di.icon = 'user';
    this.types.push(di);
  }

  myTl(key: string): string {
    return this.translation.translate('estimates.viewPopup.' + key);
  }

  init(operation: string, view: ViewInfo, views: ViewInfo[]) {
    this.operation = operation;
    this.view = view;
    this.views = views;
    this.name.errorCode = '';
    this.name.errorArgs = undefined;

    this.inputLabel = operation === MoreKeys.Delete? "" : this.myTl('viewName');
    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate(operation !== MoreKeys.Delete? 'estimates.viewManager.save' : 'ok');

    this.yesReplace = false;
    this.replacingId = undefined;

    // TODO: Use user's role, estimate's project and project permissions to hide types that user can't use
    this.types[0].text = this.translation.translate('estimates.viewManager.userDefinedViews');

    switch (operation) {
      case ViewInfoKeys.Rename:
      case ViewInfoKeys.SaveAs:
        this.title = this.myTl(operation === ViewInfoKeys.Rename? 'titleRename' : 'titleSaveAs');
        this.placeholder = this.myTl('viewName');
        this.name.setInitialValue(view.name);
        break;
      case MoreKeys.Duplicate:
        this.title = this.myTl('titleDuplicate');
        this.placeholder = this.myTl('viewName');
        this.name.setInitialValue(`${view.name} (${this.myTl('duplicate')})`);
        break;
      case MoreKeys.Delete:
        this.title = this.myTl('titleDelete');
        this.placeholder = '';
        this.name.setInitialValue('');
        
        this.delete = this.translation.translate('delete').toLocaleLowerCase();
        this.para1 = this.translation.translate('estimates.viewPopup.deleteP1', {name: view.name});
        this.para2 = this.translation.translate('estimates.viewPopup.deleteP2', {text: this.delete});
        break;
    }

    setTimeout(() => {
      const elem = document.getElementById(`${this.id}-input`);
      if (elem) elem.focus();
    }, 0);
  }

  get toolTipViewName() {
    return this.name.hasValue ? this.name.value : "";
  }

  get okDisabled() {
    if (this.operation === MoreKeys.Delete) {
      return this.name.value.trim().toLocaleLowerCase() !== this.delete.toLocaleLowerCase();
    }
    if (this.operation !== ViewInfoKeys.SaveAs) {
      return this.name.hasError || !this.name.hasValue || (this.operation === ViewInfoKeys.Rename && this.name.hasValue && this.name.value === this.view.name);
    }
    if (this.replacingId && this.yesReplace) return false;
    return this.name.errorArgs || this.name.hasError || !this.name.hasValue
  }

  onOk() {
    if (this.operation == ViewInfoKeys.SaveAs) {
      if (!this.checkNames(this.name.value.toLocaleLowerCase()) && !this.yesReplace) {
        return;
      }
    } else if (this.operation == MoreKeys.Duplicate) {
      if (!this.checkNames(this.name.value.toLocaleLowerCase())) {
        return;
      }
    }

    let vpd = new ViewOperationData(this.operation);
    vpd.view = this.view;

    switch (this.operation) {
      case MoreKeys.Delete:
        this.views.remove(this.view);
        break;
      case ViewInfoKeys.Rename:
        this.view.name = this.name.value;
        // TODO: View type
        break;
      case MoreKeys.Duplicate:
        // TODO: For other types
        vpd.clone = ViewPopupComponent.cloneViewAndCopyValues(this.view, {name: this.name.value, type: ViewInfoType.User});
        // Add it to the list
        this.views.push(vpd.clone);
        break;
      case ViewInfoKeys.SaveAs:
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
          vpd.clone = ViewPopupComponent.cloneViewAndCopyValues(this.view, {name: this.name.value, type: ViewInfoType.User});
          this.views.push(vpd.clone);
        } else {
          // Find and copy
          let index = ViewInfo.findIndex(this.views, uv => uv.id === this.replacingId);
          this.views[index] = vpd.clone = ViewPopupComponent.copyView(this.view, this.views[index]);
          this.views[index].name = vpd.clone.name = this.name.value;
        }

        // Clear since it's cloned/copied
        vpd.clone.changedByUser = false;
        break;
    }

    this.close.emit(vpd);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  validateNameKey(): boolean {
    if (this.operation === MoreKeys.Delete) {
      return true;
    }

    if (!TextInputValidator.validateMaxLength(this.name, this.consts.name.maxLength)) {
      return false;
    }

    if (this.operation == ViewInfoKeys.SaveAs || this.operation == MoreKeys.Duplicate || this.operation == ViewInfoKeys.Rename) {
      if (!this.checkNames(this.name.value.toLocaleLowerCase())) {
        return false;
      }
      if (this.operation == ViewInfoKeys.SaveAs) {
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

    this.name.value = this.name.value.trim();
    return true;
  }

  checkNames(ln: string): boolean {
    if (this.views) {
      // For now, view names are unique within each type
      const uviews = this.views.filter(uv => uv.type === ViewInfoType.User);
      const found = (this.operation !== ViewInfoKeys.SaveAs && this.operation !== MoreKeys.Duplicate)? 
        uviews.firstOrDefault(uv => uv.name.toLocaleLowerCase() === ln && uv.id !== this.view.id):
        uviews.firstOrDefault(uv => uv.name.toLocaleLowerCase() === ln);

      if (found) {
        if (this.operation !== ViewInfoKeys.SaveAs) {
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
    if (event.keyCode == Key.Enter && !this.okDisabled) {
      this.onOk();
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.keyCode == Key.Escape) this.onCancel();
  }

  toggleReplace() {
    if (this.yesReplace) {
      // Turn off red alert
      this.name.errorCode = '';
    } else {
      this.name.errorCode = 'viewReplacePrompt';
    }
  }

  static copyView(source: ViewInfo, target: ViewInfo): ViewInfo {
    // Back up
    const oldName = target.name;
    const oldId = target.id;
    const oldType = target.type;

    target = ViewInfo.deepClone(source);

    // Restore
    target.name = oldName;
    target.id = oldId;
    target.type = oldType;

    return target;
  }

  static cloneViewAndCopyValues(view: ViewInfo, values: object): ViewInfo {
    let clone = ViewInfo.deepClone(view);
    clone.id = Guid.create().toString();
    // Apply values
    Object.keys(values).forEach(key => {
        if (clone.hasOwnProperty(key)) {
            clone[key] = values[key];
        }
    });
    return clone;
  }
}