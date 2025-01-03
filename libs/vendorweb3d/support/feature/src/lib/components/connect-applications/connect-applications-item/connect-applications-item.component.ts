import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from '../../../services/connect-applications/connect-applications.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-connect-applications-item',
  templateUrl: './connect-applications-item.component.html',
  styleUrl: './connect-applications-item.component.scss',
})
export class ConnectApplicationsItemComponent implements OnInit {
  @Input() type: ConnectItemTypesEnum;
  @Input() title: string;
  @Input() id: string;
  @Input() appType: string;
  @Output() loadingStateChange = new EventEmitter<boolean>(false);
  private unsubscribe = new Subject<void>();
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  fileNameWithExtension: string;

  constructor(private connectApplicationService: ConnectApplicationService) {}

  ngOnInit() {
    this.parseFileName();
  }

  initFile(): void {
    this.loadingStateChange.emit(true);
    this.connectApplicationService
      .getConnectApplicationById(this.appType, this.id)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((response) => {
        console.log(response, 'Response');
        if (response instanceof Blob) {
          this.streamDownload(response);
          this.loadingStateChange.emit(false);
        }
      });
  }

  streamDownload(response: Blob): void {
    const blob = new Blob([response], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.fileNameWithExtension;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  parseFileName(): void {
    this.fileNameWithExtension = this.id.split('/').pop();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
