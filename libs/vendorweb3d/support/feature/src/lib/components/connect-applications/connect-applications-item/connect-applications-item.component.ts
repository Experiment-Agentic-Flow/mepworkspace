import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from '../../../services/connect-applications/connect-applications.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-connect-applications-item',
  templateUrl: './connect-applications-item.component.html',
  styleUrl: './connect-applications-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConnectApplicationsItemComponent implements OnInit, OnDestroy {
  @Input() type: ConnectItemTypesEnum;
  @Input() title: string;
  @Input() id: string;
  @Input() appType: string;
  @Output() loadingStateChange = new EventEmitter<boolean>(false);
  private readonly unsubscribe = new Subject<void>();
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  fileNameWithExtension: string;

  constructor(
    private readonly connectApplicationService: ConnectApplicationService,
    private readonly renderer: Renderer2
  ) {}

  ngOnInit() {
    this.parseFileName();
  }

  initFile(): void {
    this.loadingStateChange.emit(true);
    this.connectApplicationService
      .getConnectApplicationById(this.appType, this.id)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((response) => {
        if (response) {
          this.downloadFileByUrl(response, this.fileNameWithExtension);
          this.loadingStateChange.emit(false);
        }
      });
  }

  downloadFileByUrl(url: string, fileName: string): void {
    const anchor = this.renderer.createElement('a');
    this.renderer.setAttribute(anchor, 'href', url);
    this.renderer.setAttribute(anchor, 'download', fileName);
    this.renderer.appendChild(document.body, anchor);
    anchor.click();
    this.renderer.removeChild(document.body, anchor);
  }

  parseFileName(): void {
    this.fileNameWithExtension = this.id.split('/').pop();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
