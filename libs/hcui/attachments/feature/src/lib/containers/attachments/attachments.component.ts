import { take } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { ConnectEmbed, destroyListeners } from '@twebcomponents/tc-emb-api';
import { StateService } from '../../application-services/state.service';
import { AttachmentsConfig } from '../../config/attachments.config';

@Component({
  selector: 'mep-attachments',
  templateUrl: './attachments.component.html',
  styleUrls: ['./attachments.component.scss'],
})
export class AttachmentsComponent implements OnInit, OnDestroy {
  constructor(
    private stateService: StateService,
    @Inject(AttachmentsConfig) private attachmentsConfig: AttachmentsConfig
  ) {}

  ngOnInit(): void {
    this.stateService.clearSelectedEstimate();

    const connectEnvironment = this.attachmentsConfig.trimbleConnectEnvironment as ConnectEnvironment;

    //Static connect projects used for testing,
    //this will be removed once we have the connect ids done from the functionality implemented by Pheonix
    const projectId = connectEnvironment === 'stage' ? '2jqFj9ps6k4' : 'Q5OVVN0OFsk';
    const rootId = connectEnvironment === 'stage' ? '9BzrvPq1c2U' : '29LUhBgPBHA';

    this.stateService.accessToken$.pipe(take(1)).subscribe((token) => {
      ConnectEmbed(
        {
          dimensions: { width: '100%', height: '100%' },
          accessToken: token,
          projectId: projectId,
          embed: 'filemgmt',
          rootId: rootId,
          env: connectEnvironment,
          controller: () => {},
        },
        document.getElementById('attachmentsEmbeddedContent')
      )
        .then(() => {})
        .catch(() => {});
    });
  }

  ngOnDestroy(): void {
    destroyListeners();
  }
}

type ConnectEnvironment = 'internal' | 'testing' | 'stage' | 'prod';
