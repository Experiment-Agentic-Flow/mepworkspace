import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  DownloadOptions,
  MultiDownloadOptions,
  ApplicationVersion,
  ToggleButton,
} from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-download-dropdown',
  templateUrl: './download-dropdown.component.html',
  styleUrls: ['./download-dropdown.component.scss'],
  standalone: false,
})
export class DownloadDropdownComponent {
  @Input() onlyITMOptionAvailable: boolean = false;
  @Input() onlyRFAOptionAvailable: boolean = false;
  @Input() isAllOptionAvailable: boolean = true;
  @Input() isDownload: boolean;
  @Input() allActionText: string;
  @Output() actionClick = new EventEmitter<DownloadOptions>();

  applicationVersionButtons: ToggleButton[] = [
    {
      label: ApplicationVersion.ApplicationVersion2024,
      isSelected: false,
    },
    {
      label: ApplicationVersion.ApplicationVersion2025,
      isSelected: true,
    },
  ];

  multiDownloadOptions = MultiDownloadOptions;

  onApplicationVersionChanged(button: ToggleButton): void {
    this.applicationVersionButtons.forEach((btn) => {
      btn.isSelected = btn.label === button.label;
    });
  }

  onActionClick(downloadOption: MultiDownloadOptions, applicationVersion: number | null = null) {
    this.actionClick.emit({ downloadOption, applicationVersion });
  }

  getSelectedYear(): number {
    const selectedButton =
      this.applicationVersionButtons.find((btn) => btn.isSelected) ??
      this.applicationVersionButtons[this.applicationVersionButtons.length - 1];

    return Number(selectedButton.label);
  }
}
