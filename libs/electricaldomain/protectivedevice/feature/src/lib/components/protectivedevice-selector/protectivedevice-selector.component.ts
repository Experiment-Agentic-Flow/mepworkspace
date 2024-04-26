import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatListModule, MatSelectionListChange } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Subscription } from 'rxjs';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { DeviceData, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatListModule,
    MatSelectModule,
    MatToolbarModule
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ProtectivedeviceSelectorComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = []

  totalItems: number | undefined;
  selectionItems: Array<SelectionDevice> | undefined;
  lastAddedPage: number | undefined;

  manufacturerOptions: Array<string>;
  selectedManufacturerOptions: Array<string>;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade) {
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
    //console.log('initialize in mep-protectivedevice-selector');

    let subscription1$ = this.protectivedeviceFacade.getFilteredResponse$.pipe().subscribe(getFilteredResponse => {
      //console.log('%cIn getFilteredResponse$.pipe() in mep-protectivedevice-selector', 'background: black; color: LightGreen');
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
    console.log(`${selectionDevice.deviceData.manufacturer} - ${selectionDevice.deviceData.family} - ${selectionDevice.deviceData.type} - ${selectionDevice.deviceData.protection} - ${this.getRatingAString(selectionDevice.rating)} was selected`);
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

  //
  // "Strings" region
  //

  getStringProtectiveDevicesSelector(): string {
    // en string
    return "Protective Devices Selector";

    // nl string
    //return "Stroomkringbeveiliging selecteren";
  }

  getStringManufacturer(): string {
    // en string
    return "Manufacturer";

    // nl string
    //return "Fabrikant";
  }

  getStringFamily(): string {
    // en string
    return "Family";

    // nl string
    //return "Categorie";
  }

  getStringType(): string {
    // en string
    return "Type";

    // nl string
    //return "Type";
  }

  getStringProtection(): string {
    // en string
    return "Protection";

    // nl string
    //return "Beveiliging";
  }

  getStringRatingA(): string {
    // en string
    return "Rating (A)";

    // nl string
    //return "Nominale stroom (A)";
  }

  getRatingString(rating: number): string {
    // en string
    return rating === -1 ? "Auto" : rating.toString();

    // nl string
    //return rating === -1 ? "Auto" : rating.toString();
  }

  getRatingAString(rating: number): string {
    // en string
    return rating === -1 ? "Auto" : `${rating.toString()}A`;

    // nl string
    //return rating === -1 ? "Auto" : `${rating.toString()}A`;
  }

  getStringSelect(): string {
    // en string
    return "Select";

    // nl string
    //return "Select";
  }

  getStringShowMore(): string {
    // en string
    return "Show more";

    // nl string
    //return "Show more";
  }

  getPdCountString(): string {
    // en string
    return `Showing ${this.selectionItems!.length} of ${this.totalItems}`;

    // nl string
    //return `Showing ${this.selectionItems!.length} of ${this.totalItems}`;
  }
}
