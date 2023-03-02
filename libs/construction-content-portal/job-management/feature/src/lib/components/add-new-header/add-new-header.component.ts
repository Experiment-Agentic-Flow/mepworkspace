import { Component, OnInit, OnDestroy } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobConfigurationModel, MappedToModel, AddNewHeaderDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import mappedToMock from '../../assets/json/mappedToHeaders.json';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';
import mockData from './../../assets/json/jobConfigurationMock1.json';
@Component({
  selector: 'mep-add-new-header',
  templateUrl: './add-new-header.component.html',
  styleUrls: ['./add-new-header.component.scss'],
})
export class AddNewHeaderComponent implements OnInit, OnDestroy {
  public columns = [{ id: 1, name: null, separator: ',' }];
  public selectedMappedTo: string;
  public mappedTo: MappedToModel[];
  public importedFileHeaders: JobConfigurationModel[];
  public headerSeparators = [
    {name:'Comma(,)', value: ","},
    {name: 'Pipe(|)', value: "|"},
    {name: 'Space', value: " "},
    {name: 'Dash(-)', value: "-"},
    {name: 'Semi-colon(;)', value: ";"},
  ]
  private unsubscribe = new Subject<void>();
  readonly translationBaseSelector = 'jobManagement.jobConfiguration';

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.mappedTo = mappedToMock;
    this.importedFileHeaders = importedFileHeaders;
  }

  public onNewColumn() {
    this.columns.push({ id: this.columns.length + 1, name: null, separator: null });
  }

  public onClearColumn(id: number) {
    let idx = this.columns.findIndex((a) => a.id === id);
    this.columns.splice(idx, 1);
  }

  public onAddNewHeaderDialogClose() {
    let newHeader: AddNewHeaderDialog = {
      flag: false,
      newHeaderData: {
        id: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: false
      }
    };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public addNewHeader(): void {

    let newImportedFileHeader = '';
    let newSampleValue = '';

    if(this.columns.length === 1) {
      newImportedFileHeader = this.columns[0].name.importedFileHeader;
      newSampleValue = this.columns[0].name.sampleValue;
    }

    for(let i = 0; i < this.columns.length; i++){
      const next = this.columns[i+1];
      if(i+1 < this.columns.length){
        newImportedFileHeader = newImportedFileHeader + this.columns[i].name.importedFileHeader + next.separator;
        newSampleValue = newSampleValue + this.columns[i].name.sampleValue + next.separator;
      }
      if(this.columns.length - 1 == i && this.columns.length > 1) {
        newImportedFileHeader = newImportedFileHeader + this.columns[i].name.importedFileHeader;
        newSampleValue = newSampleValue + this.columns[i].name.sampleValue;
      }
    }

    let newHeader: AddNewHeaderDialog = {
      newHeaderData: {
        id: 123,
        importedFileHeader: newImportedFileHeader,
        sampleValue: newSampleValue,
        mappedTo: this.selectedMappedTo,
        businessRule: null,
        notes: null,
        mapStatus: 'User Created',
        approvalStatus: false
      },
      flag: false,
    };

    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
    this.jobManagamentFacade.isAddNewHeaderDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      if (res.newHeaderData.mappedTo) {
        let importedHeader = res.newHeaderData.importedFileHeader;
        let insertIndex = mockData.findIndex((x) => x.importedFileHeader === importedHeader) + 1;
        mockData.splice(insertIndex, 0, res.newHeaderData);
      }
    });
  }

  public disabledAddButton() {
    let count = 0;
    for (let i = 0; i < this.columns.length; i++) {
      if (this.selectedMappedTo && this.columns[i].name && this.columns[i].separator) {
        count++;
      }
    }
    if (count === this.columns.length) {
      return false;
    } else {
      return true;
    }
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
