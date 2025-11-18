/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, Input, Output, EventEmitter, OnDestroy, ViewChild } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { FieldPath, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { FieldInfoBase } from '@hcworkspace/ecui/utils-common-model';
import { KeyboardEventKey } from '../common/keyboard';
import { ListManagerComponent } from '../list-manager/list-manager.component';
import { NgIf } from '@angular/common';
import { PrimaryButtonComponent } from '../buttons/primary-button/primary-button.component';

export class ImportOptions {
  filename: string = "";
  textData: string; //the contents of the selected text data file
  hasColumnHeadings: boolean = false;

  columnHeadings: string[] = [];
  mappedItems: object[] = [];
  availableItems: object[] = [];
  keyPath = FieldPath.nameof<FieldInfoBase>("fieldName");
  textPath = FieldPath.nameof<FieldInfoBase>("fieldDisplayName");

  file: File; //the file object from the file input element
  title: string;
  mapToListLabel: string;
  mappedLabel: string;
  availableListLabel: string;
  mandatoryFieldNames: string[];

  constructor(mandatoryFieldNames?: string[]) {
    this.mandatoryFieldNames = mandatoryFieldNames;
  }
}

@Component({
  selector: "import-popup",
  templateUrl: "./import-popup.component.html",
  styleUrls: [
    "./import-popup.component.scss",
    "../modals/bs-modal.css"
  ],
  imports: [TranslocoDirective, ListManagerComponent, NgIf, PrimaryButtonComponent]
})
export class ImportPopupComponent implements OnDestroy {
  @Input() importOptions = new ImportOptions();
  @Input() id = "import-popup";

  @Output() close = new EventEmitter<ImportOptions>();

  @ViewChild("listmanager") listManager: ListManagerComponent;

  private translationLanguageChanged: TranslationLanguageChanged;

  showWarningMessage = false;
  warningMessageKey = "importOptions.importFieldsMandatory";
  warningMessageArgs = { fieldNames: ""};
  importText: string;
  cancelText: string;
  importFileNameText: string;
  chooseFileText: string;
  hasColumnHeadingsText: string;
  instructions: string;
  stepOne: string;
  stepTwo: string;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    this.importText = this.translation.translate("importButton");
    this.cancelText = this.translation.translate("cancel");
    this.chooseFileText = this.translation.translate("chooseFile");
    this.importFileNameText = this.translation.translate("importOptions.importFileName");
    this.hasColumnHeadingsText = this.translation.translate("importOptions.importFileHasAColumnHeaderRow");
    this.instructions = this.translation.translate("importOptions.instructions");
    this.stepOne = this.translation.translate("importOptions.stepOne");
    this.stepTwo = this.translation.translate("importOptions.stepTwo");
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  get okDisabled() {
    let hasMapping = false;
    const keyPath = this.importOptions.keyPath;
    this.importOptions.mappedItems.forEach(mf => {
      if (mf && mf[keyPath]) 
        hasMapping = true;
      });

    return ! this.importOptions.filename || !hasMapping;
  }

  getMissingMandatoryFields(): string[] {
    const keyPath = this.importOptions.keyPath;
    const textPath = this.importOptions.textPath;
    const missingMandatoryFields: string[] = [];
    if (this.importOptions.mandatoryFieldNames?.length) {
      this.importOptions.mandatoryFieldNames.forEach(fieldName => {
        if ( ! this.importOptions.mappedItems?.find(item => item && item[keyPath] === fieldName)) {
          const item = this.importOptions.availableItems.firstOrDefault(item => item[keyPath] === fieldName)
          if (item)
            missingMandatoryFields.push(item[textPath]);
        }
      });
    }
    
    return missingMandatoryFields;
  }

  onOk() {
    if(!this.okDisabled) {
      const missingMandatoryFields = this.getMissingMandatoryFields();
      if(missingMandatoryFields.length === 0) {
        this.showWarningMessage = false;
        this.close.emit(this.importOptions);
      } else {
        this.showWarningMessage = true;
        this.warningMessageArgs = { fieldNames: missingMandatoryFields.join(",") }
      }
    }
  }

  onCancel() {
    this.close.emit(undefined);
  }

  onValidateMappedItems(mappedItems: object[]) {
    // We could start complaining about manadatory fields earlier on here.
  }
  
  clickHasColumnHeadings(event: MouseEvent) {
    const element = event.target as HTMLInputElement;
    this.importOptions.hasColumnHeadings = element.checked;
    this.setImportColumns(this.importOptions.textData);
  }

  clickFileDisplayName(event: MouseEvent) {
    // TODO: why isn't this getting called from (click)="clickFileDisplayName()" ?
    const filenameElement = document.getElementById(this.id + "-import-filename") as HTMLInputElement;
    if (filenameElement) {
      filenameElement.click();
    }
  }

  setImportColumns(text: string) {
    if (!text)
      return;

    var lines = text.split("\r\n");
    var headingstab = lines[0].split("\t");
    var headingscomma = lines[0].split(",");
    if (this.importOptions.hasColumnHeadings) {
      // the user says the file has column headers
      if (headingstab.length > headingscomma.length)
        this.importOptions.columnHeadings = headingstab;
      else
        this.importOptions.columnHeadings = headingscomma;
    } else {
      // the user says the file does not have column headers
      const nColumns = Math.max(headingstab.length, headingscomma.length)
      this.importOptions.columnHeadings = [];
      for (let i = 0; i < nColumns; i++) {
        this.importOptions.columnHeadings.push("");
      }
    }
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.onOk();
        break;

      case KeyboardEventKey.Escape:
        this.onCancel();
        break;

      case "1": //set focus to list 1
        var element = document.getElementById(this.listManager.id + "-list1");
        if (element)
          element.focus();
        break;

      case "2": //set focus to list 2
        var element = document.getElementById(this.listManager.id + "-list2");
        if (element)
          element.focus();
        break;
    }
  }

  onChangeFilename(event: InputEvent) {
    if ((event.target as HTMLInputElement).files && (event.target as HTMLInputElement).files.length) {
      const input = event.target as HTMLInputElement
      const file = input.files[0];
      this.importOptions.file = file;
      const fd = document.getElementById(this.id + "-display-filename") as HTMLInputElement;
      if (fd) {
        fd.value = file.name;
        this.importOptions.filename = file.name;
      }

      var fr = new FileReader();
      fr.onload = () => {
        var text = fr.result as string;
        this.importOptions.textData = text;
        this.setImportColumns(text);

        // Blank out the filename so we will get a change event if the user reselects the same file.
        // Then it will load the file fresh again in case the user made changes to the file.
        const fileInput = document.getElementById(this.id + "-import-filename") as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }
      }
      fr.readAsText(file);
    }
  }
}