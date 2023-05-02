import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ManufacturerModel, DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable } from 'rxjs';
import providersList from './../../assets/json/manufacturersList.json';
import columnOptionsMock from './../../assets/json/columnOptions.json';
import rowOptionsMock from './../../assets/json/rowOptions.json';
import rowDelimiterOptionsMock from './../../assets/json/rowDelimiterList.json';
import columnDelimiterOptionsMock from './../../assets/json/columnDelimiterList.json';
import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-job-import',
  templateUrl: './job-import.component.html',
  styleUrls: ['./job-import.component.scss'],
})
export class JobImportComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public providersList: ManufacturerModel[];
  public manufacturerForm: FormGroup;
  public uploadedFile = [];
  public fileTypeFlag: boolean = false;
  public enableUpload: boolean = false;
  public mfrSelected: boolean = false;
  public fileType: string;
  public columnOptions = [];
  public rowOptions = [];
  public rowDelimiterOptions = [];
  public columnDelimiterOptions = [];
  public encodingList = ['utf-8', 'ANSI'];
  public localeList = ['en-us'];
  public languageList = ['en-us'];
  public countryList = ['USA'];
  public isAddNewMfrDialogVisible$: Observable<boolean>;
  public closeDropdown = null;
  public dialogFns: DialogFnsType = { alert, custom };
  public options = ["Yes", "No"];

  constructor(
    private fb: FormBuilder,
    private jobManagamentFacade: JobManagementFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.providersList = providersList;
    this.manufacturerForm = this.fb.group({
      selectProvider: [null, Validators.required],
      rowRange: ['', Validators.required],
      columnRange: ['', Validators.required],
      pricingField: ['', Validators.required],
      priceEffectiveDate: [''],
      rowNumber: ['1'],
      encoding: ['utf-8', Validators.required],
      locale: ['en-us', Validators.required],
      language: ['en-us', Validators.required],
      country: ['USA', Validators.required],
    });
    this.isAddNewMfrDialogVisible$ = this.jobManagamentFacade.isAddNewMfrDialogVisible$;
    this.columnOptions = columnOptionsMock;
    this.rowOptions = rowOptionsMock;
    this.rowDelimiterOptions = rowDelimiterOptionsMock;
    this.columnDelimiterOptions = columnDelimiterOptionsMock;
  }

  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public fileHandler(event: any): void {
    this.fileTypeFlag = false;
    this.uploadedFile = [];
    const file: File = event.target.files[0];
    this.fileType = file.name.split('.').pop();
    this.fileTypeCheck(file);
  }

  public onFileDropped(event: any): void {
    this.fileTypeFlag = false;
    this.uploadedFile = [];
    const file: File = event[0];
    this.fileType = file.name.split('.').pop();
    this.fileTypeCheck(file);
  }

  public fileTypeCheck(file: File){
    switch(this.fileType) {
      case 'txt':
        this.uploadedFile.push(file);
        break;
      case 'xlsx':
        this.uploadedFile.push(file);
        break;
      case 'xls':
        this.uploadedFile.push(file);
        break;
      case 'tsv':
        this.uploadedFile.push(file);
        break;
      case 'xml':
        this.uploadedFile.push(file);
        break;
      case 'csv':
        this.uploadedFile.push(file);
        this.manufacturerForm.controls['rowRange'].patchValue('New Line');
        this.manufacturerForm.controls['columnRange'].patchValue(',');
        this.manufacturerForm.get('rowNumber').addValidators(Validators.required);
        break;
      default:
        this.fileTypeFlag = true;
    }

    if (this.uploadedFile.length > 0) {
      this.enableUpload = true;
    } else this.enableUpload = false;
  }

  public onRemoveFile(): void {
    this.uploadedFile = [];
    this.fileTypeFlag = false;
    this.enableUpload = false;
    this.manufacturerForm.patchValue({ rowRange: '', columnRange: '', pricingField: '' , priceEffectiveDate: ''});
    this.manufacturerForm.get('rowNumber').clearValidators();
    this.manufacturerForm.get('priceEffectiveDate').clearValidators();
  }

  public selectedProviderEvent(event: any) {
    if (event === null || event === '') {
      this.mfrSelected = false;
      this.uploadedFile = [];
      this.fileTypeFlag = false;
      this.enableUpload = false;
    } else this.mfrSelected = true;
  }

  public onAddNewMfrDialogOpen(){
    this.jobManagamentFacade.handleJobImportDialog(false);
    this.jobManagamentFacade.handleAddNewMfrDialog(true);
    // Manually closing ng-select dropdown on button click inside dropdown
    this.closeDropdown = false;
    setTimeout(() => {
    // Resetting the 'isOpen' dropdown value
      this.closeDropdown = null;
    }, 500);
  }

  public onJobImportDialogClose(): void {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.confirmDialogMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();

    result.then((dialogResult: any) => {
      this.jobManagamentFacade.handleJobImportDialog(!dialogResult);
    });
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onValueChanged(e){
    e.value === 'Yes'
      ? this.manufacturerForm.get('priceEffectiveDate').addValidators(Validators.required)
      : this.manufacturerForm.get('priceEffectiveDate').clearValidators();
  }
}
