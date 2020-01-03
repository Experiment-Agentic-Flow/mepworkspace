import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Input, EventEmitter, Output, OnDestroy, ViewChild } from '@angular/core';
import { LaborPayloadModel, IndirectLaborCrewItemModel, CloseoutFacade, NewIndirectLaborCrewItemModel, UpdatablePropertyNamesLabor, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, takeWhile, take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss']
})
export class IndirectlaborComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();

  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedLaborPayload: LaborPayloadModel;
  laborAsync =  this.closeoutFacade.labor$
  rateTypesData: any;
  newIndirectLaborCrewItemModel: IndirectLaborCrewItemModel = {
        id: null,
        description:  '[' + this.translocoService.translate('closeout.laborTab.indirectLaborTab.addIndirectLabor') + ']',
        hours: 0,
        cost:  0,
        burden:  0,
        fringe:  0,
        hourlyCost: 0,
        total:  0,
        delete:false
  };
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  alive = true;
  added = false;
  gridRowLength: number;
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;

  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.DirectLaborTotalsShow(false);

    this.dataSource$ = this.closeoutFacade.labor$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.indirectLaborCrewItemList.map(indirectLaborCrewItem => new NewIndirectLaborCrewItemModel(indirectLaborCrewItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedLaborPayload = _.cloneDeep(x);
    });
  }

  deleteRow(data) {
    this.dataSourceDeleting(data.row.key);
  }

  dataSourceDeleting(key: string) {
    this.updatedLaborPayload.indirectLaborCrewItemList.find(il => il.id === key).delete = true;
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<IndirectLaborCrewItemModel, UpdatablePropertyNamesLabor>>) {
    const indirectLaborListIndex = this.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'description':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].description = update.description;
          break;
        }
      case 'hours':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].hours = update.hours;
          break;
        }
      case 'cost':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].cost = update.cost;
          break;
        }
      case 'burden':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].burden = update.burden;
          break;
        }
      case 'fringe':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].fringe = update.fringe;
          break;
        }

    }
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  addLabor() {
    this.updatedLaborPayload.indirectLaborCrewItemList.push(this.newIndirectLaborCrewItemModel);
    this.saveLabor.emit(this.updatedLaborPayload);
    this.added = true;
  }

  onEditorPreparing(e) {
    if(e.parentType === "dataRow"){

      e.editorOptions.onFocusIn = function(args){
        args.element.querySelector('.dx-texteditor-input').select();
      }
   }
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onContentReady(e) {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {//don't do this twice as onContentReady fires mulitple times

      //console.log("gridRowLength "+this.gridRowLength)
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.dataGrid.instance.getCellElement(this.gridRowLength, 'description');
          this.dataGrid.instance.focus(cell);
          this.dataGrid.instance.editCell(this.gridRowLength, 'description');
        }, 700);
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(flag => {
        if (flag) {
          this.dataGrid.instance.columnOption("burden", "visible", false);
          this.dataGrid.instance.columnOption("fringe", "visible", false);
          this.dataGrid.instance.columnOption("hourlyCost", "visible", false);
        }
    });
  }
}
