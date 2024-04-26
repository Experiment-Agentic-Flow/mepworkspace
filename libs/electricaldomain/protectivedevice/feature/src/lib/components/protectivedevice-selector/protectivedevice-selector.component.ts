import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Subscription } from 'rxjs';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { DeviceData, GetFilteredRequest, ProtectivedeviceFacade } from '../../../../../data-access/src/';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import {setupTransloco} from '../../../../../../common/data-access/src/lib/transloco.helper';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, TranslocoDirective],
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
  selectionItems: Array<DeviceData> | undefined;
  lastAddedPage: number | undefined; 

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, lang);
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

}