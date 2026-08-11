import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ConnectApplicationItem, ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from '../../services/connect-applications/connect-applications.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-connect-applications',
  templateUrl: './connect-applications.component.html',
  styleUrl: './connect-applications.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConnectApplicationsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  appConnectors: { [key: string]: { title: string; button: string; isExpanded: boolean } } = {
    fabrication: {
      title: 'Autodesk Fabrication',
      button: '2024, 2025, and 2026 compatible',
      isExpanded: false,
    },
    revit: {
      title: 'Autodesk Revit',
      button: '2024, 2025, and 2026 compatible',
      isExpanded: false,
    },
  };
  connectApplications: ConnectApplicationItem[];
  isFabricationExpanded: boolean = false;
  isRevitExpanded: boolean = false;
  isDownloadInProgress: boolean = false;
  areApplicationsLoading: boolean = true;

  constructor(private readonly connectApplicationService: ConnectApplicationService) {}

  ngOnInit() {
    this.connectApplicationService
      .getConnectApplications()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((response) => {
        this.connectApplications = response.appConnectors;
        this.areApplicationsLoading = false;
      });
  }

  onLoadingStateChange(isLoading: boolean): void {
    this.isDownloadInProgress = isLoading;

    Object.keys(this.appConnectors).forEach((key) => {
      this.appConnectors[key].isExpanded = false;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
