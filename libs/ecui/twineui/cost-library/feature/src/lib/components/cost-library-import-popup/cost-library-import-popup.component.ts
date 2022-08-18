import { Component, Input, Output, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { FieldInfo, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { ListManagerComponent } from 'libs/ecui/ui-common/src/lib/components/list-manager/list-manager.component';
//import { ListManagerComponent } from '@hcworkspace/ecui/ui-common';

export class CostLibraryImportOptions {
  filename: string = "";
  textData: string; //the contents of the selected text data file
  hasColumnHeadings: boolean = false;
  columnHeadings: string[] = [];
  mappedFields: string[] = [];
  availableFieldDisplayNames: string[] = [];
  availableFieldnames: string[];
  file: any; //the file object from the file input element
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'cost-library-import-popup',
  templateUrl: './cost-library-import-popup.component.html',
  styleUrls: [
    './cost-library-import-popup.component.scss',
    '../../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
  ]
})
export class CostLibraryImportPopupComponent implements OnInit, OnDestroy {
  private _costLibraryImportOptions: CostLibraryImportOptions = new CostLibraryImportOptions();
  @Input() 
  set costLibraryImportOptions(options: CostLibraryImportOptions) {
    //this._costLibraryImportOptions = CostLibraryImportPopupComponent.deepCopy(options);
    this._costLibraryImportOptions = options;
  }
  get costLibraryImportOptions() {
    return this._costLibraryImportOptions;
  }

  @Output() close = new EventEmitter<CostLibraryImportOptions>();

  @ViewChild('listmanager') listManager: ListManagerComponent;

  id = "cost-library-import-popup";
  private translationLanguageChanged: TranslationLanguageChanged;

  okText = "OK";
  cancelText = "Cancel";
  titleText = "Import Cost Library Items";
  chooseFileText = "Choose File";
  hasColumnHeadingsText = "My data has column headers";

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
  }

  loadTranslations() {
    this.okText = this.translation.translate("ok");
    this.cancelText = this.translation.translate("cancel");
    //this.titleText = this.translation.translate("importOptions.importCostLibraryItems");
    //this.chooseFileText = this.translation.translate("importOptions.chooseFile");
    //this.hasColumnHeadingsText = this.translation.translate("importOptions.myDataHasColumnHeaders");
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
    this.costLibraryImportOptions.mappedFields.forEach(mf => {if (mf) hasMapping = true;});
    return ! this.costLibraryImportOptions.filename || !hasMapping;
  }

  onOk() {
    this.close.emit(this.costLibraryImportOptions);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  clickHasColumnHeadings(event: MouseEvent) {
    const element = event.target as HTMLInputElement;
    this.costLibraryImportOptions.hasColumnHeadings = element.checked;
    this.setImportColumns(this.costLibraryImportOptions.textData);
  }

  setImportColumns(text: string) {
    if (!text)
      return;

    var lines = text.split("\r\n");
    var headingstab = lines[0].split("\t");
    var headingscomma = lines[0].split(",");
    if (this.costLibraryImportOptions.hasColumnHeadings) {
      // the user says the file has column headers
      if (headingstab.length > headingscomma.length)
        this.costLibraryImportOptions.columnHeadings = headingstab;
      else
        this.costLibraryImportOptions.columnHeadings = headingscomma;
    } else {
      // the user says the file does not have column headers
      const nColumns = Math.max(headingstab.length, headingscomma.length)
      this.costLibraryImportOptions.columnHeadings = [];
      for (let i = 0; i < nColumns; i++) {
        this.costLibraryImportOptions.columnHeadings.push("");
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
        if (this.listManager.selectedItemList1 == undefined)
          this.listManager.selectedItemList1 = 0;
        var element = document.getElementById("listmgr_list1_item" + this.listManager.selectedItemList1);
        if (element)
          element.focus();
        break;

      case '2': //set focus to list 2
        if (this.listManager.selectedItemList2 == undefined)
          this.listManager.selectedItemList2 = 0;
        var element = document.getElementById("listmgr_list2_item" + this.listManager.selectedItemList2);
        if (element)
          element.focus();
        break;
    }
  }

  onChangeFilename(event: InputEvent) {
    if ((event.target as HTMLInputElement).files && (event.target as HTMLInputElement).files.length) {
      const input = event.target as HTMLInputElement
      const file = input.files[0];
      this.costLibraryImportOptions.file = file;
      const fd = document.getElementById("filenameDisplay") as HTMLInputElement;
      if (fd) {
        fd.value = file.name;
        this.costLibraryImportOptions.filename = file.name;
      }

      var fr = new FileReader();
      fr.onload = () => {
        var text = fr.result as string;
        this.costLibraryImportOptions.textData = text;
        this.setImportColumns(text);

        // Blank out the filename so we will get a change event if the user reselects the same file.
        // Then it will load the file fresh again in case the user made changes to the file.
        const fileInput = document.getElementById("importFilename") as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }
      }
      fr.readAsText(file);
    }
  }

  static deepCopy<T>(source: T): T {
    return Array.isArray(source)
    ? source.map(item => this.deepCopy(item))
    : source instanceof Date
    ? new Date(source.getTime())
    : source && typeof source === 'object'
    ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
       Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
       o[prop] = this.deepCopy(source[prop]);
       return o;
       }, Object.create(Object.getPrototypeOf(source)))
    : source as T;
  }
}