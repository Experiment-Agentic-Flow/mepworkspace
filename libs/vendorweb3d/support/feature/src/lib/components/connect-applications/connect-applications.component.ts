import { Component, OnInit } from '@angular/core';
import { ConnectApplicationItem, ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from '../../services/connect-applications/connect-applications.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-connect-applications',
  templateUrl: './connect-applications.component.html',
  styleUrl: './connect-applications.component.scss',
})
export class ConnectApplicationsComponent implements OnInit {
  private unsubscribe = new Subject<void>();
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  appConnectors: { [key: string]: string } = {
    revit: 'Autodesk Revit 2024 Compatible',
    fabrication: 'Autodesk Fabrication 2024 Compatible',
  };
  connectApplications: ConnectApplicationItem[];
  isExpanded: boolean = false;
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

  onOpened(): void {
    this.isExpanded = true;
  }

  onClosed(): void {
    this.isExpanded = false;
  }

  onLoadingStateChange(isLoading: boolean): void {
    this.areApplicationLoading = isLoading;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
