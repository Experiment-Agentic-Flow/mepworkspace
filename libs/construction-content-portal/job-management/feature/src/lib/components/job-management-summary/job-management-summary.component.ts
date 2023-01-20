import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, Observable, of, combineLatest } from 'rxjs';
import { AssigneeListModel, JobSummaryModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { map, scan } from 'rxjs/operators';
import jobsMockData from './../../assets/json/job-summary-mock-data.json';
import assigneeMockData from './../../assets/json/assigneeList.json';
@Component({
  selector: 'mep-ccui-job-management-summary',
  templateUrl: './job-management-summary.component.html',
  styleUrls: ['./job-management-summary.component.scss'],
})
export class JobManagementSummaryComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement.jobManagementSummary';
  public jobMangement$: Observable<JobSummaryModel[]>;
  public assigneeList: AssigneeListModel[];
  public sortedColumn$ = new BehaviorSubject<string>('');
  public getSorting: string;
  public sortJobMangement$: Observable<JobSummaryModel[]>;
  public prioritiesList = ["High", "Low", "Medium"];
  public statusList = ["Approved", "Rules Configuration", "Header Configuration", "Job Configuration", "Final Approval"];
  public propertyGroupList = [ "Reference IDs", "Core Properties", "Pricing", "Attribution", "Specifications", "Extention Document"];
  public ascending: string = "asc";
  public descending: string = "desc";
  public sortDirection$ = this.sortedColumn$.pipe(
    scan<string, {col: string, dir: string}>((sort, val) => {
      return sort.col === val
        ? { col: val, dir: sort.dir === this.descending ? this.ascending : this.descending }
        : { col: val, dir: this.descending }
    }, {dir: this.descending, col: ''})
  )

  constructor() {}

  ngOnInit(): void {
    this.getSortingOrder();
    this.getJobs();
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobMangement$ = of(jobsMockData);
    this.assigneeList = assigneeMockData;
    this.loadJobs();
  }

  public loadJobs(){
    this.sortJobMangement$ = combineLatest(this.jobMangement$, this.sortDirection$).pipe(
      map(([list, sort]) => !sort.col ? list : this.sortByColumn(list, sort.col, sort.dir))
    );
  }

  public getSortingOrder(){
    this.sortDirection$.subscribe((res: any)=>{
      this.getSorting = res.dir;
    })
  }

  public sortByColumn(list: any, column: string, direction = this.descending): any[] {
    let sortedArray = (list).sort((a: any,b: any)=>{
      if(a[column] > b[column]){
        return (direction === this.descending) ? 1 : -1;
      }
      if(a[column] < b[column]){
        return (direction === this.descending) ? -1 : 1;
      }
      return 0;
    })
    return sortedArray;
  }

  public subJobDropdown(row: any): void {
    row.hasSubJobs = !row.hasSubJobs;
  }

  public sortOn(column: string) {
    this.sortedColumn$.next(column);
  }
}
