import { Component, OnInit, OnDestroy } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ImportedFileHeader, MappedToModel } from '@hcworkspace/construction-content-portal/job-management/model';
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
  public columns = [{ id: 1, name: null, separator: null }];
  public selectedMappedTo: string;
  public mappedTo: MappedToModel[];
  public importedFileHeaders: ImportedFileHeader[];
  public seperators = ['Comma(,)', 'Pipe(|)', 'Space', 'Dash(-)', 'Semi-colon(;)'];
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

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewHeaderDialogClose() {
    this.jobManagamentFacade.handleAddNewHeaderDialog(false);
  }

  public addNewHeader() {
    let obj = {
      id: 123,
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
    this.jobManagamentFacade.addNewHeader$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      if (res.importedFileHeader) {
        let importedHeader = res.importedFileHeader;
        let insertIndex = mockData.findIndex((x) => x.importedFileHeader === importedHeader) + 1;
        mockData.splice(insertIndex, 0, res);
      }
    });
  }

  public disabledAddButton() {
    let count = 0;
    for (let i = 0; i < this.columns.length; i++) {
      if (this.selectedMappedTo && this.columns[i].name) {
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
