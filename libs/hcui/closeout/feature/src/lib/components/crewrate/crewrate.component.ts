import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { takeWhile, take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import { LaborPayloadModel, NewLaborCrewItemModel, LaborRateType } from '@hcworkspace/hcui/closeout/data-access';
import { Guid } from 'guid-typescript';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-crewrate',
  templateUrl: './crewrate.component.html',
  styleUrls: ['./crewrate.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CrewrateComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Input() getValidValue: (newValue: any) => number;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();

  updatedLaborPayload: LaborPayloadModel;
  dataSource;
  currentFilter = { key: 'auto', name: 'Immediately' };
  laborAsync = this.closeoutFacade.labor$;
  gridDisabled: boolean;
  alive = true;
  isUkLicense: boolean;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private featureFlagApi: FeatureFlagsApi
  ) {}

  ngOnInit() {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.updatedLaborPayload = cloneDeep(data);

      this.dataSource = new DataSource({
        store: new ArrayStore({
          data: data.crewItemList.map((crewItem) => new NewLaborCrewItemModel(crewItem)),
          key: 'id',
          onUpdating: (key, update) => this.dataSourceUpdating(key, update),
        }),
      });

      this.dataSource.load().done(() => {});
    });

    this.featureFlagApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUKLicense) => {
      this.isUkLicense = isUKLicense;
    });
  }

  dataSourceUpdating(key: any, update: any): any {
    const crewRateListIndex = this.updatedLaborPayload.crewItemList.findIndex((x) => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'description': {
        this.updatedLaborPayload.crewItemList[crewRateListIndex].description = update.description;
        break;
      }
      case 'quantity': {
        this.updatedLaborPayload.crewItemList[crewRateListIndex].quantity = update.quantity;
        break;
      }
      case 'cost': {
        this.updatedLaborPayload.crewItemList[crewRateListIndex].cost = update.cost;
        break;
      }
      case 'burden': {
        this.updatedLaborPayload.crewItemList[crewRateListIndex].burden = update.burden;
        break;
      }
      case 'fringe': {
        this.updatedLaborPayload.crewItemList[crewRateListIndex].fringe = update.fringe;
        break;
      }
    }

    this.updatedLaborPayload.rateType = LaborRateType.Crew;
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  onCellPrepared(e) {
    if (e.rowType === 'data' && e.column.dataField === 'total') {
      e.cellElement.bgColor = '#f7f8fa';
    }
  }

  onEditorPreparing(e) {
    if (e.parentType === 'dataRow') {
      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      };
    }
  }

  addLabor() {
    this.updatedLaborPayload.crewItemList.unshift(
      new NewLaborCrewItemModel({
        id: Guid.create().toString(),
        description: '--',
      })
    );
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  ensureValidCost = (newData, newValue) => {
    newData.cost = this.getValidValue(newValue);
  };

  ensureValidBurden = (newData, newValue) => {
    newData.burden = this.getValidValue(newValue);
  };

  ensureValidFringe = (newData, newValue) => {
    newData.fringe = this.getValidValue(newValue);
  };

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  deleteDirectLabor = (e) => {
    this.updatedLaborPayload.crewItemList.splice(
      this.updatedLaborPayload.crewItemList.findIndex((x) => x.id === e.row.key),
      1
    );
    this.saveLabor.emit(this.updatedLaborPayload);
  };

  ngOnDestroy() {
    this.alive = false;
  }
}
