import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
//import { environment } from '../../environments/environment';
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
      this.tokenConfig.accessToken = params.get("accesstoken") as string;
      this.explorerConfig.projectId =  params.get("projectid") as string;
      // if( environment.isProd)
      // {
      //   this.url =  WorkspaceAPI.getConnectEmbedUrl();
      // }
      // else
      {
        this.url = "https://web.stage.connect.trimble.com/?isEmbedded=true"; // environment.fmsUrl;
      }
      console.log(this.url );
      console.log(params.keys);
      console.log(this.tokenConfig);
      console.log(this.explorerConfig);
    }
  );
  }
  @ViewChild('explorerIframe')  explorerIframe!: ElementRef;
  url = '';
  title = 'client';
  tokenConfig: TokenConfig = {
    accessToken: "",
    refreshToken: `<refreshToken>`, //(optional)
    expiresIn: 30000, //(optional)
  };

  explorerConfig : ExplorerConfig = {
    projectId: "",
    folderId:""
  };

  ngAfterViewInit()
  {
    
    WorkspaceAPI.connect(this.explorerIframe.nativeElement,(event:any, args:any) => {
      console.log("Event log: ", event, args);
    },
    30000,
  ).then(async (API) => {
    await API.embed.setTokens({ ...this.tokenConfig });
    await API.embed.initFileExplorer({ ...this.explorerConfig });
  })
  .catch(error => console.log(error));
  }
}
