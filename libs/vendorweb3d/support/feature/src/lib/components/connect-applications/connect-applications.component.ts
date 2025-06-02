import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  ConnectApplicationItem,
  ConnectAppTypesEnum,
  ConnectItemTypesEnum,
} from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from '../../services/connect-applications/connect-applications.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-connect-applications',
  templateUrl: './connect-applications.component.html',
  styleUrl: './connect-applications.component.scss',
  standalone: false
})
export class ConnectApplicationsComponent implements OnInit, OnDestroy {
  private unsubscribe = new Subject<void>();
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  appConnectors: { [key: string]: { title: string; button: string } } = {
    fabrication: {
      title: 'Autodesk Fabrication',
      button: '2024 and 2025 compatible',
    },
    revit: {
      title: 'Autodesk Revit',
      button: '2024 and 2025 compatible',
    },
  };
  protected readonly ConnectAppTypesEnum = ConnectAppTypesEnum;
  connectApplications: ConnectApplicationItem[];
  isFabricationExpanded: boolean = false;
  isRevitExpanded: boolean = false;
  areApplicationLoading = true;

  constructor(private connectApplicationService: ConnectApplicationService) {}

  ngOnInit() {
    this.connectApplicationService
      .getConnectApplications()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((response) => {
        this.connectApplications = response.appConnectors;
        this.areApplicationLoading = false;
      });
  }

  onOpened(id: string): void {
    switch (id) {
      case ConnectAppTypesEnum.Fabrication:
        this.isFabricationExpanded = true;
        break;
      case ConnectAppTypesEnum.Revit:
        this.isRevitExpanded = true;
        break;
    }
  }

  onClosed(id: string): void {
    switch (id) {
      case ConnectAppTypesEnum.Fabrication:
        this.isFabricationExpanded = false;
        break;
      case ConnectAppTypesEnum.Revit:
        this.isRevitExpanded = false;
        break;
    }
  }

  onLoadingStateChange(isLoading: boolean): void {
    this.areApplicationLoading = isLoading;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
