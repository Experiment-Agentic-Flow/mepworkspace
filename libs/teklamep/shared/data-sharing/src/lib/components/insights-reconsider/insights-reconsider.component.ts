/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  ComponentRef,
  Input,
  OnInit,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { DataSharingService } from '../../services/data-sharing-service';
import { DataSharingComponent } from '../data-sharing/data-sharing.component';

@Component({
  selector: 'mep-insights-reconsider',
  templateUrl: './insights-reconsider.component.html',
  styleUrls: ['./insights-reconsider.component.scss'],
})
export class InsightsReconsiderComponent implements OnInit, AfterViewInit {
  @ViewChild('container', { read: ViewContainerRef }) container: any;

  constructor(private dataSharingService: DataSharingService, private resolver: ComponentFactoryResolver) {}

  ngAfterViewInit(): void {
    this.dataSharingService.showModalSubject.subscribe((consent) => {
      this.create(consent);
    });
  }

  @Input() consent = false;

  ngOnInit(): void {}

  create(consent: boolean) {
    this.container.clear();
    const factory = this.resolver.resolveComponentFactory(DataSharingComponent);
    const componentRef: ComponentRef<DataSharingComponent> = this.container.createComponent(factory);
    componentRef.instance.accepted = consent === true;
    componentRef.instance.consent.subscribe((userConsent: any) => {
      this.dataSharingService.consent.next(userConsent);
      this.container.clear();
    });
  }

  reconsider() {
    this.create(this.consent);
  }
}
