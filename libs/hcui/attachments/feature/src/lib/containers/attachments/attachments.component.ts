import { takeUntil } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { ConnectEmbed, destroyListeners } from '@twebcomponents/tc-emb-api';
import { StateService } from '../../application-services/state.service';
import { AttachmentsConfig } from '../../config/attachments.config';
import { combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-attachments',
  templateUrl: './attachments.component.html',
  styleUrls: ['./attachments.component.scss'],
})
export class AttachmentsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private stateService: StateService,
    @Inject(AttachmentsConfig) private attachmentsConfig: AttachmentsConfig
  ) {}

  ngOnInit(): void {
    this.stateService.clearSelectedEstimate();

    const connectEnvironment = this.attachmentsConfig.trimbleConnectEnvironment as ConnectEnvironment;

    combineLatest([this.stateService.accessToken$, this.stateService.connectProject$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([token, connectProject]) => {
        ConnectEmbed(
          {
            dimensions: { width: '100%', height: '100%' },
            accessToken: token,
            projectId: connectProject.id,
            embed: 'filemgmt',
            rootId: connectProject.rootId,
            env: connectEnvironment,
            controller: this.messageController,
          },
          document.getElementById('attachmentsEmbeddedContent')
        )
          .then(() => {})
          .catch(() => {});
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    destroyListeners();
  }

  messageController = (event) => {
    if (event && event.data && event.data.action) {
      if (event.data.action === 'TC_FILE_ITEM_CLICKED') {
        window.open(event.data.data.link, '_blank');
      }
    }
  };
}

type ConnectEnvironment = 'internal' | 'testing' | 'stage' | 'prod';
