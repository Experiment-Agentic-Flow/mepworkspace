import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as WorkspaceAPI from 'trimble-connect-workspace-api';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';
import { FmsEnvironmentsConfig } from '../config/fms-environments.config';


@Component({
  selector: 'mep-fms-component',
  templateUrl: './fms-component.component.html',
  styleUrls: ['./fms-component.component.scss'],
})
export class FmsComponent implements OnInit {
  constructor(
    private route: ActivatedRoute, 
    @Inject(FmsEnvironmentsConfig) private fmsConfig: FmsEnvironmentsConfig,
    private fmsconnectFacade: FmsconnectFacade) {}
  fmsEnvironmentConfig = this.fmsConfig.fmsConnectEnvironment as FMSEnvironment;

  ngOnInit(): void {
    this.fmsconnectFacade.selectTokenConfig$.subscribe( tokenConfig =>{
        this.fmsconnectFacade.selectExplorerConfig$.subscribe( explorerConfig => {
          const currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;

          currentIframe.src = WorkspaceAPI.getConnectEmbedUrl(this.fmsEnvironmentConfig);
          currentIframe.hidden = false;

          WorkspaceAPI.connect(
            currentIframe,
            (event: any, args: any) => {
              this.eventHandler(args);
            },
            30000
          ).then(async (API) => {
            await API.embed.setTokens({ ...tokenConfig! });
            await API.embed.initFileExplorer({ ...explorerConfig! });
          });
        })
      })
    
    // this.route.queryParams.subscribe((params) => {
    //   const tokenConfig: TokenConfig = {
    //     accessToken: '',
    //     refreshToken: '', //(optional)
    //     expiresIn: 30000, //(optional)
    //   };

    //   const explorerConfig: ExplorerConfig = {
    //     projectId: '',
    //     folderId: '',
    //   };

    //   tokenConfig.accessToken = params['accesstoken'] as string;
    //   explorerConfig.projectId = params['projectid'] as string;

    //   const currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;

    //   currentIframe.src = WorkspaceAPI.getConnectEmbedUrl(this.fmsEnvironmentConfig);
    //   currentIframe.hidden = false;

    //   WorkspaceAPI.connect(
    //     currentIframe,
    //     (event: any, args: any) => {
    //       this.eventHandler(args);
    //     },
    //     30000
    //   ).then(async (API) => {
    //     await API.embed.setTokens({ ...tokenConfig });
    //     await API.embed.initFileExplorer({ ...explorerConfig });
    //   });
    // });
  }

  eventHandler = (event: any) => {
    if (event && event.data && event.action) {
      if (event.action === 'file.selected') {
        window.open(event.data[0].link, '_blank');
      }
    }
  };
}

type FMSEnvironment = 'int' | 'qa' | 'stage' | 'prod';
