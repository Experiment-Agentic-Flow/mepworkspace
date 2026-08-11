import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { ReplaceFilesPopupDescription, PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-file-replacement-popup',
  templateUrl: './file-replacement-popup.component.html',
  styleUrl: './file-replacement-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FileReplacementPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    height: '190px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    enableBodyScroll: false,
  };
  description: string;
  isDownloadingSingleFile: boolean;

  constructor(private readonly popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupControlService.replaceFilesPopupDescription
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((description) => {
        this.setDescription(description);
      });
  }

  replace() {
    this.popupControlService.setPopupResponse(PopupResponse.Replace);
    this.popupControlService.switchPopup(false, PopupType.Replace);
  }

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.Replace);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private setDescription(description: ReplaceFilesPopupDescription): void {
    const { filesCount, fileName } = description;
    this.isDownloadingSingleFile = filesCount === 1;
    this.description = this.isDownloadingSingleFile
      ? `“${fileName}” already exists. Replacing it will overwrite its content.`
      : `Multiple files, including “${fileName}”, already exist. Replacing them will overwrite their content.`;
  }
}
