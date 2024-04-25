import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Subscription } from 'rxjs';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { DeviceData, GetFilteredRequest, ProtectivedeviceFacade } from '../../../../../data-access/src/';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    MatToolbarModule,
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ProtectivedeviceSelectorComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = []

  totalItems: number | undefined; 
  selectionItems: Array<DeviceData> | undefined;
  lastAddedPage: number | undefined; 

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade) {
    this.initialize();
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
          this.selectionItems = getFilteredResponse.items;
        }
        else {
          this.selectionItems = this.selectionItems.concat(getFilteredResponse.items);
        }

        this.lastAddedPage = getFilteredResponse.pageIndex;
      }
    });

    this.subscriptions.push(subscription1$);
  }

  ngOnInit(): void {
    let getFilteredRequest = {} as GetFilteredRequest;
    getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null;
  }

  select(deviceData: DeviceData): void {
    console.log(`${deviceData.manufacturer} - ${deviceData.family} - ${deviceData.type} - ${deviceData.protection} was selected`);
  }

  showLoadMoreButton(): boolean {
    return this.selectionItems!.length < this.totalItems!;
  }

  showMore(): void {
    let getFilteredRequest = {} as GetFilteredRequest;
    getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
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
