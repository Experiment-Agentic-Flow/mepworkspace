import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Key } from '@grapecity/wijmo';
import { TextInputLogic, TextInputValidator, MoreKeys } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoType, ViewInfoKeys } from "../estimate/spreadsheet/view/ViewInfo";
import { EstimateView } from "../../models/estimate-model";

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
  @Output() close = new EventEmitter();

  operation: string;
  private view: ViewInfo;
  readonly name = new TextInputLogic();
  views: EstimateView[];

  title: string;
  placeholder: string;
  inputLabel: string;
  okText: string = "OK";
  cancelText: string = "Cancel";
  delete: string;
  para1: string;
  para2: string;

  types: {id: string, name: string}[] = [];

  constructor(private translation: TranslocoService) {
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
  }

  myTl(key: string): string {
    return this.translation.translate('estimates.viewPopup.' + key);
  }

  init(operation: string, view: ViewInfo, views?: EstimateView[]) {
    this.operation = operation;
    this.view = view;
    this.views = views;
    this.name.errorCode = '';

    this.inputLabel = operation === MoreKeys.Delete? "" : this.myTl('viewName');
    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate('ok');
    
    if (this.types.length == 0) {
      // TODO: In future, project and enterprise types
      this.types = [{id: ViewInfoType.User, name: this.translation.translate('estimates.viewManager.userDefinedViews')}];
    }
    // TODO: Use user's role, estimate's project and project permissions to hide types that user can't use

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

  get okDisabled() {
    if (this.operation === MoreKeys.Delete) {
      return this.name.value.trim().toLocaleLowerCase() !== this.delete.toLocaleLowerCase();
    }
    // TODO: SaveAs
    return this.name.hasError || !this.name.hasValue || (this.operation === ViewInfoKeys.Rename && this.name.hasValue && this.name.value === this.view.name);
  }

  get toolTipViewName() {
    return this.name.hasValue ? this.name.value : "";
  }

  onOk() {
    if (this.operation === MoreKeys.Delete) {
      this.close.emit([this.operation, undefined]);
    } else {
      this.close.emit([this.operation, this.name.value]);
    }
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
      const uviews = this.views.filter(uv => uv.viewType === ViewInfoType.User);
      if (uviews.any(uv => uv.viewName.toLocaleLowerCase() === ln)) {
        this.name.errorCode = 'viewAlreadyExists';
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
}