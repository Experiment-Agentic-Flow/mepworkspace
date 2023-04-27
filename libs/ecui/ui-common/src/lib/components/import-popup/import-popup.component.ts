import { Component, Input, Output, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
//import { ListManagerComponent } from 'libs/ecui/ui-common/src/lib/components/list-manager/list-manager.component';
import { ListManagerComponent, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService } from '@hcworkspace/ecui/ui-common';

export class ImportOptions {
  filename: string = "";
  textData: string; //the contents of the selected text data file
  hasColumnHeadings: boolean = false;
  columnHeadings: string[] = [];
  mappedFieldNames: string[] = [];
  availableFieldDisplayNames: string[] = [];
  availableFieldNames: string[];
  file: File; //the file object from the file input element
  title: string;
  mapToListLabel: string;
  mappedLabel: string;
  availableListLabel: string;
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'import-popup',
  templateUrl: './import-popup.component.html',
  styleUrls: [
    './import-popup.component.scss',
    '../modals/bs-modal.css'
  ]
})
export class ImportPopupComponent implements OnInit, OnDestroy {
  @Input() importOptions = new ImportOptions();
  @Input() id = "import-popup";

  @Output() close = new EventEmitter<ImportOptions>();

  @ViewChild('listmanager') listManager: ListManagerComponent;

  private translationLanguageChanged: TranslationLanguageChanged;

  showWarningMessage = false;
  importText = "Import";
  cancelText = "Cancel";
  importFileNameText = "Import File Name";
  chooseFileText = "Browse";
  hasColumnHeadingsText = "My data has column headers";
  instructions = "Below on the left is a list of fields we detected from your import file. " +
                  "Select a <i>Column From Your Data</i> then double-click a <i>Field Label Option<i> from the list on the right, or select it " +
                  "and click the Assign '&lt;&lt;' button. This will be used while importing to map your data to the correct fields. " +
                  "Double-click an <i>Import Field Label</i> or select it and click the Remove '&gt;&gt;' button to unassign it.";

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
  }

  languageChanged() {
    this.loadTranslations();
  }

  ngOnInit(): void {

  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  get okDisabled() {
    let hasMapping = false;
    this.importOptions.mappedFieldNames.forEach(mf => {if (mf) hasMapping = true;});
    return ! this.importOptions.filename || !hasMapping;
  }

  onOk() {
    if(!this.okDisabled) {
      let hasCode = this.importOptions.mappedFieldNames?.find(field => field === "Code");
      if(hasCode) {
        this.showWarningMessage = false;
        this.close.emit(this.importOptions);
      } else {
        this.showWarningMessage = true;
      }
    }
  }

  onCancel() {
    this.close.emit(undefined);
  }

  onValidateSelectedListItem() {
    this.showWarningMessage = false;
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

      case '1': //set focus to list 1
        var element = document.getElementById(this.listManager.id + "-list1");
        if (element)
          element.focus();
        break;

      case '2': //set focus to list 2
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

  // static deepCopy<T>(source: T): T {
  //   return Array.isArray(source)
  //   ? source.map(item => this.deepCopy(item))
  //   : source instanceof Date
  //   ? new Date(source.getTime())
  //   : source && typeof source === 'object'
  //   ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
  //      Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
  //      o[prop] = this.deepCopy(source[prop]);
  //      return o;
  //      }, Object.create(Object.getPrototypeOf(source)))
  //   : source as T;
  // }
}