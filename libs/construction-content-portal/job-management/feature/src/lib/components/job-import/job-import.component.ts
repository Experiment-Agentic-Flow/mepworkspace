import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ManufacturerModel } from '@hcworkspace/construction-content-portal/job-management/model';
import manufacturersList from './../../assets/json/manufacturersList.json';

@Component({
  selector: 'mep-job-import',
  templateUrl: './job-import.component.html',
  styleUrls: ['./job-import.component.scss'],
})
export class JobImportComponent implements OnInit {
  public manufacturersList: ManufacturerModel[];
  public manufacturerForm: FormGroup;
  public uploadedFile = [];
  public fileTypeFlag: boolean = false;
  public enableUpload: boolean = false;
  public mfrSelected: boolean = false;
  public fileType: string;
  public rowOptions = ['Row1', 'Row2', 'Row3'];
  public columnOptions = ['Column1', 'Column2', 'Column3'];
  public encodingList = ['utf-8', 'ANSI'];
  public localeList = ['en-us'];
  public languageList = ['en-us'];
  public countryList = ['USA'];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.manufacturersList = manufacturersList;
    this.manufacturerForm = this.fb.group({
      selectMfr: ['', Validators.required],
      rowRange: ['', Validators.required],
      columnRange: ['', Validators.required],
      rowDelimiter: [''],
      columnDelimiter: [''],
      rowDelimiterCSV: [''],
      columnDelimiterCSV: [''],
      encoding: ['utf-8', Validators.required],
      locale: ['en-us', Validators.required],
      language: ['en-us', Validators.required],
      country: ['USA', Validators.required],
    });
  }

  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public fileHandler(event: any): void {
    this.fileTypeFlag = false;
    const file: File = event.target.files[0];
    this.fileType = file.name.substring(file.name.lastIndexOf('.') + 1);

    if (
      this.fileType == 'xlsx'||
      this.fileType == 'csv' ||
      this.fileType == 'xls' ||
      this.fileType == 'txt' ||
      this.fileType == 'tsv' ||
      this.fileType == 'xml'
    ) {
      this.uploadedFile.push(file);
    } else {
      this.fileTypeFlag = true;
    }
    this.clearEvent(event);
    if (this.uploadedFile.length > 0) {
      this.enableUpload = true;
    } else this.enableUpload = false;
  }

  public onFileDropped(event: any): void {
    this.fileTypeFlag = false;
    this.uploadedFile = [];

    for (let i = 0; i < event.length; i++) {
      const file: File = event[i];
      const fileType = file.name.substring(file.name.lastIndexOf('.') + 1);
      this.fileType = fileType;

      if (fileType == 'xlsx' || fileType == 'csv' || fileType == 'xls' || fileType == 'txt' || fileType == 'tsv') {
        this.uploadedFile.push(file);
      } else {
        this.fileTypeFlag = true;
      }
    }
    if (this.uploadedFile.length > 0) {
      this.enableUpload = true;
    } else this.enableUpload = false;
  }

  public onClear(event: any): void {
    this.uploadedFile = [];
    this.fileTypeFlag = false;
    this.enableUpload = false;
    this.manufacturerForm.patchValue({ rowRange: '', columnRange: '' });
  }

  public selectedMfr(event: any) {
    if (event.value == null || event.value == '') {
      this.mfrSelected = false;
      this.uploadedFile = [];
      this.fileTypeFlag = false;
      this.enableUpload = false;
    } else this.mfrSelected = true;
  }

  public uploadFile(event: any): void {}

  public closeDialog(): void {
    this.mfrSelected = false;
    this.uploadedFile = [];
    this.fileTypeFlag = false;
    this.enableUpload = false;
    this.manufacturerForm.patchValue({ selectMfr: '' });
  }
}
