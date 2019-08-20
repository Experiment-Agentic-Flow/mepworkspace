import DataSource from 'devextreme/data/data_source';
import { Component, OnInit, OnDestroy, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Observable, Subscription, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

import { PhysicalDrawing } from '@hcworkspace/persist';
import { StateService } from '../../application-services/state.service';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-manage-drawings',
  templateUrl: './manage-drawings.component.html',
  styleUrls: ['./manage-drawings.component.scss']
})
export class ManageDrawingsComponent implements OnInit, AfterViewInit, OnDestroy {
  
  public dataSource$: Observable<PhysicalDrawing[]>;
  private selectedEstimateIdSub: Subscription; 
  private selectedEstimateId: BehaviorSubject<string>;
  
  @ViewChild('physicalDrawingsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Output() onSave = new EventEmitter<PhysicalDrawing[]>();
  @Output() onCancel = new EventEmitter<void>();

  constructor(private stateService: StateService){
    this.selectedEstimateId = new BehaviorSubject('');
  }

  ngOnInit(){

    this.dataSource$ = this.stateService.physicalDrawings$.pipe(map(pd => [...pd]));
    this.selectedEstimateIdSub = this.stateService.selectedEstimateId$.subscribe(value => this.selectedEstimateId.next(value));
    this.stateService.loadEstimate(this.selectedEstimateId.value);

  }

  ngAfterViewInit(): void  {

  
  }

  save(){
    const dataItems: PhysicalDrawing[] = this.dataGrid.instance.getDataSource().items();
    this.onSave.emit(dataItems);
  }

  cancel(){
    this.onCancel.emit();
  }

  ngOnDestroy(){
    if (this.selectedEstimateIdSub){
      this.selectedEstimateIdSub.unsubscribe();
    }
  }
}