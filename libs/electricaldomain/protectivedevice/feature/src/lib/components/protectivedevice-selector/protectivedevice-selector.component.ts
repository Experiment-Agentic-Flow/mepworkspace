import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatListModule, MatSelectionListChange } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Subscription, concat } from 'rxjs';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { DeviceData, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import {setupTransloco} from '../../../../../../common/data-access/src/lib/transloco.helper';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatListModule,
    MatSelectModule,
    MatToolbarModule,
    TranslocoDirective
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'pd',
      loader: loader,
    }),
  ]
})
export class ProtectivedeviceSelectorComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = []

  totalItems: number | undefined;
  selectionItems: Array<SelectionDevice> | undefined;
  lastAddedPage: number | undefined;

    manufacturerOptions: Array<string>;
    selectedManufacturerOptions: Array<string>;
    constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, lang);
    this.initialize();

    this.manufacturerOptions = new Array<string>("M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9");
    this.selectedManufacturerOptions = new Array<string>;
  }

  ngOnInit(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    let subscription1$ = this.protectivedeviceFacade.getFilteredResponse$.pipe().subscribe(getFilteredResponse => {
      if (getFilteredResponse !== null && getFilteredResponse !== undefined) {
        if (this.totalItems === undefined) {
          this.totalItems = getFilteredResponse.totalItems;
        }

        if (this.selectionItems === undefined) {
          this.selectionItems = this.convertDeviceDataToSelectionDevice(getFilteredResponse.items);
        }
        else {
          this.selectionItems = this.selectionItems.concat(this.convertDeviceDataToSelectionDevice(getFilteredResponse.items));
        }

        this.lastAddedPage = getFilteredResponse.pageIndex;
      }
    });

    this.subscriptions.push(subscription1$);
  }

  convertDeviceDataToSelectionDevice(deviceDataItems: Array<DeviceData>): Array<SelectionDevice> {
    let selectionDeviceItems = new Array<SelectionDevice>;

    deviceDataItems.forEach(deviceDataItem => {
      let selectionDeviceRatings = new Array<number>;
      // isAutoRating is true when the value "-1" is used for the rating.
      selectionDeviceRatings.push(-1);
      selectionDeviceRatings = selectionDeviceRatings.concat(deviceDataItem.ratings!);

      let selectionDevice = {
        deviceData: deviceDataItem,
        isAutoRating: true,
        // isAutoRating is true when the value "-1" is used for the rating.
        rating: -1,
        ratings: selectionDeviceRatings
      };

      selectionDeviceItems.push(selectionDevice);
    });

    return selectionDeviceItems;
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null;
  }

  select(selectionDevice: SelectionDevice): void {
    let rating = selectionDevice.rating == -1 ? "Auto" : `${selectionDevice.rating} A`;
    console.log(`${selectionDevice.deviceData.manufacturer} - ${selectionDevice.deviceData.family} - ${selectionDevice.deviceData.type} - ${selectionDevice.deviceData.protection} - ${rating} was selected`);
  }

  isShowMoreButtonVisible(): boolean {
    return this.selectionItems!.length < this.totalItems!;
  }

  showMore(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }
    manufacturerFiltersChange(e: MatSelectionListChange) {
        this.selectedManufacturerOptions = [];
        e.source.selectedOptions.selected.forEach(option => {
            this.selectedManufacturerOptions.push(option.value)
        });

        console.log(this.selectedManufacturerOptions);
    }
}
