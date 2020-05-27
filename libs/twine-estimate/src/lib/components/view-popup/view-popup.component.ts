import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Key } from '@grapecity/wijmo';
import { Guid } from 'guid-typescript';
import { TextInputLogic, TextInputValidator, MoreKeys } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoType, ViewInfoKeys, ViewOperationData } from "../estimate/spreadsheet/view/ViewInfo";
import { DropdownItem } from '@hcworkspace/twine-libraries';

@Component({
  selector: 'view-popup',
  templateUrl: './view-popup.component.html',
  styleUrls: [
    './view-popup.component.css',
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

  constructor(private translation: TranslocoService) {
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

    this.inputLabel = operation === MoreKeys.Delete? "" : this.myTl('viewName');
    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate(operation !== MoreKeys.Delete? 'estimates.viewManager.save' : 'ok');

    // TODO: Use user's role, estimate's project and project permissions to hide types that user can't use
    this.types[0].text = this.translation.translate('estimates.viewManager.userDefinedViews');

    switch (operation) {
      case ViewInfoKeys.Rename:
      case ViewInfoKeys.SaveAs:
        this.title = this.myTl(operation === ViewInfoKeys.Rename? 'titleRename' : 'titleSaveAs');
        this.placeholder = this.myTl('viewName');
        this.name.setInitialValue(view.name);
        if (operation === ViewInfoKeys.SaveAs) {
          this.yesReplace = false;
          this.replacingId = undefined;
        }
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
        
        this.delete = this.translation.translate('delete').toLowerCase();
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
    if (this.replacing && this.yesReplace) return false;
    return this.name.hasError || !this.name.hasValue
  }

  onOk() {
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
        vpd.clone = new ViewInfo();
        Object.assign(vpd.clone, this.view);
        vpd.clone.name = this.name.value;
        vpd.clone.type = ViewInfoType.User;
        vpd.clone.id = Guid.create().toString();

        // Add it to the list
        this.views.push(vpd.clone);
        break;
      case ViewInfoKeys.SaveAs:
        // Change TV, SaveAs UV
        // a) No  replace -> Add -> Steps: clear TV.edited, clone TV as UV, add UV, reset TV
        // b) Yes replace -> Upd -> Steps: clear TV.edited, clone TV as UV, replace UV0 w/ UV, reset TV
        // Change UV, Save As UV
        // a) No  replace -> Add -> Steps: clear UV.edited, clone UV as UV1, add UV1, reset UV
        // b) Yes replace -> Upd -> Steps: clear UV.edited, clone UV as UV1, replace UV0 w/ UV1, reset UV

        this.view.changedByUser = false;

        if (vpd.view.type === ViewInfoType.TrimbleSupplied) {
          if (!this.yesReplace) {
            // Clone
            vpd.clone = ViewInfo.clone(this.view, this.name.value);
            this.views.push(vpd.clone);
          } else {
            // Copy
            vpd.clone = this.views.mustFind(uv => uv.id === this.replacingId);
            ViewInfo.copy(this.view, vpd.clone);
          }
          // TODO: Reset TV
          // TWINE views aren't stored in memory, so no need to reset changed one
        } else {
          if (!this.yesReplace) {
            // Clone
            vpd.clone = ViewInfo.clone(this.view, this.name.value);
            this.views.push(vpd.clone);
          } else {
            // Copy
            vpd.clone = this.views.mustFind(uv => uv.id === this.replacingId);
          }
          // TODO: Reset UV
        }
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

    if (this.views) {
      const ln = this.name.value.toLocaleLowerCase();
      // For now, view names are unique within each type
      const uviews = this.views.filter(uv => uv.type === ViewInfoType.User);
      const found = uviews.firstOrDefault(uv => uv.name.toLocaleLowerCase() === ln);

      if (found) {
        if (this.operation !== ViewInfoKeys.SaveAs) {
          this.name.errorCode = 'viewAlreadyExists';
        } else {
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

  get replacing() {
    return this.name.errorCode === "viewReplacePrompt";
  }

  yesReplace = false;
  private replacingId: string;

  yesChange(event: Event) {
    this.yesReplace = (event.target as HTMLInputElement).checked;
  }

  onKeyUpYes(event: KeyboardEvent) {
    console.log("onKeyUpYes", event.keyCode)
  }
}