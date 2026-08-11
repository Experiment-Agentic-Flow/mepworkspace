import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import {
  DownloadOptions,
  MultiDownloadOptions,
  ApplicationVersion,
  ToggleButton,
} from '@hcworkspace/vendorweb3d/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-download-dropdown',
  templateUrl: './download-dropdown.component.html',
  styleUrls: ['./download-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DownloadDropdownComponent implements OnInit, OnDestroy {
  @Input() onlyITMOptionAvailable: boolean = false;
  @Input() onlyRFAOptionAvailable: boolean = false;
  @Input() isAllOptionAvailable: boolean = true;
  @Input() isDownload: boolean;
  @Input() allActionText: string;
  @Output() actionClick = new EventEmitter<DownloadOptions>();

  private readonly unsubscribe$ = new Subject<void>();

  applicationVersionButtons: ToggleButton[] = [
    {
      label: ApplicationVersion.ApplicationVersion2024,
      isSelected: false,
    },
    {
      label: ApplicationVersion.ApplicationVersion2025,
      isSelected: false,
    },
    {
      label: ApplicationVersion.ApplicationVersion2026,
      isSelected: false,
    },
  ];

  multiDownloadOptions = MultiDownloadOptions;

  constructor(private readonly downloadFilesFacade: Vendorweb3dDownloadFilesFacade) {}

  ngOnInit(): void {
    this.subscribeToApplicationVersion();
  }

  onApplicationVersionChanged(button: ToggleButton): void {
    this.applicationVersionButtons.forEach((btn) => {
      btn.isSelected = btn.label === button.label;
    });

    this.downloadFilesFacade.applicationVersion(Number(button.label));
  }

  onActionClick(downloadOption: MultiDownloadOptions, applicationVersion: number | null = null) {
    this.actionClick.emit({ downloadOption, applicationVersion });
  }

  getApplicationVersion(): number {
    const selectedButton =
      this.applicationVersionButtons.find((btn) => btn.isSelected) ??
      this.applicationVersionButtons[this.applicationVersionButtons.length - 1];

    return Number(selectedButton.label);
  }

  private subscribeToApplicationVersion(): void {
    this.downloadFilesFacade.applicationVersion$.pipe(takeUntil(this.unsubscribe$)).subscribe((applicationVersion) => {
      this.applicationVersionButtons.forEach((btn) => {
        btn.isSelected = btn.label === applicationVersion.toString();
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
