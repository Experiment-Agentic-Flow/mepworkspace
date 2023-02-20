import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ImportedFileHeader, MappedToModel } from '@hcworkspace/construction-content-portal/job-management/model';
import mappedToMock from '../../assets/json/mappedToHeaders.json';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';

@Component({
  selector: 'mep-add-new-header',
  templateUrl: './add-new-header.component.html',
  styleUrls: ['./add-new-header.component.scss'],
})
export class AddNewHeaderComponent implements OnInit {
  public columns = [{ id: 1, name: null, separator: null }];
  public selectedMappedTo: string;
  public mappedTo: MappedToModel[];
  public importedFileHeaders: ImportedFileHeader[];
  public seperators = ['Comma(,)', 'Pipe(|)', 'Space', 'Dash(-)', 'Semi-colon(;)'];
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

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewHeaderDialogClose() {
    this.jobManagamentFacade.handleAddNewHeaderDialog(false);
  }

  public addNewHeader() {
    let obj = {
      ID: 123,
      importedFileHeader: this.columns[0].name.importedFileHeader,
      sampleValue: this.columns[0].name.sampleValue,
      mappedTo: this.selectedMappedTo,
      businessRule: null,
      notes: null,
      mapStatus: 'User Created',
      approvalStatus: false,
    };
    this.jobManagamentFacade.handleAddNewHeaderDialog(false);
    this.jobManagamentFacade.handleAddNewHeader(obj);
  }
}
