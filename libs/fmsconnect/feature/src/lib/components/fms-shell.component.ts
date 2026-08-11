import { Component, Inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { connect, getConnectEmbedUrl } from 'trimble-connect-workspace-api';
import { FmsEnvironmentsConfig } from '../config/fms-environments.config';
import { TokenConfig } from '@hcworkspace/fmsconnect/model';
import { StateService } from '../application-services/state.service';
import { combineLatest, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-fms-component',
  templateUrl: './fms-shell.component.html',
  styleUrls: ['./fms-shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FmsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  private isInitialized = false;
  constructor(
    @Inject(FmsEnvironmentsConfig) private fmsConfig: FmsEnvironmentsConfig,
    private stateService: StateService
  ) {}
  fmsEnvironmentConfig = this.fmsConfig.fmsConnectEnvironment as FMSEnvironment;

  ngOnInit(): void {
    combineLatest([this.stateService.sessionToken$, this.stateService.explorerConfig$])
      .pipe(
        filter(([_, explorerConfig]) => Boolean(explorerConfig)),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([sessionToken, explorerConfig]) => {
        if (!sessionToken || !sessionToken.accessToken || this.isInitialized) {
          return;
        }
        const tokenConfig: TokenConfig = {
          accessToken: sessionToken.accessToken,
          refreshToken: '',
        };

        const currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;
        currentIframe.src = workspaceAPI.getConnectEmbedUrl(this.fmsEnvironmentConfig);
        currentIframe.hidden = false;
        this.isInitialized = true;

        workspaceAPI
          .connect(
            currentIframe,
            (event: any, args: any) => {
              this.eventHandler(args);
            },
            30000
          )
          .then(async (API) => {
            await API.embed.setTokens({ ...tokenConfig });
            await API.embed.initFileExplorer({ ...explorerConfig! });
          });
      });
  }

  eventHandler = (event: any) => {
    if (event && event.data && event.action) {
      if (event.action === 'file.selected') {
        window.open(event.data[0].link, '_blank');
      }
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
export const workspaceAPI = {
  connect: connect,
  getConnectEmbedUrl: getConnectEmbedUrl,
};
type FMSEnvironment = 'int' | 'qa' | 'stage' | 'prod';
