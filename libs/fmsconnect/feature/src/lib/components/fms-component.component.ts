import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as WorkspaceAPI from "trimble-connect-workspace-api";

import {TokenConfig,ExplorerConfig } from '@hcworkspace/fmsconnect/model';


@Component({
  selector: 'app-fms-component',
  templateUrl: './fms-component.component.html',
  styleUrls: ['./fms-component.component.css']
})
export class FmsComponentComponent implements OnInit,AfterViewInit {
  constructor(private route: ActivatedRoute) { }
  
  ngOnInit(): void {
    this.route.queryParamMap
    .subscribe((params) => {
      let tokenConfig: TokenConfig = {
        accessToken: "",
        refreshToken: `<refreshToken>`, //(optional)
        expiresIn: 30000, //(optional)
      };
    
      let explorerConfig : ExplorerConfig = {
        projectId: "",
        folderId:""
      };
     tokenConfig.accessToken = params.get("accesstoken") as string;
      explorerConfig.projectId =  params.get("projectid") as string;
      var currentIframe = document.getElementById('explorerIframe') as HTMLIFrameElement;
      currentIframe.src = WorkspaceAPI.getConnectEmbedUrl('stage');
      currentIframe.hidden = false;

      WorkspaceAPI.connect(currentIframe,(event:any, args:any) => {
        
        this.messageController(args);
      },
      30000,
    ).then(async (API) => {
      await API.embed.setTokens({ ...tokenConfig });
      await API.embed.initFileExplorer({ ...explorerConfig });
    })
    .catch(error => console.log(error));
    }
  );
  }

  messageController = (event: any) => {
    if (event && event.data && event.action) {
      if (event.action === 'file.selected') {
        window.open(event.data[0].link, '_blank');
      }
    }
  };

  ngAfterViewInit()
  {
    
  }
}
