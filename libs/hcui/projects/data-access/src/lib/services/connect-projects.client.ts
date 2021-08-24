import { filter, takeWhile } from 'rxjs/operators';
import { ProjectsConfig } from './../config/projectsConfig';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { ProjectsStateService } from '../application-services/projects-state.service';
import { ConnectObject } from 'trimble-connect-sdk';
import { from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConnectProjectsClient extends TC.TCPS implements OnDestroy {
  isAlive = true;

  connectObject: ConnectObject = <ConnectObject> {
    origin: "//app.stage.connect.trimble.com"
  }

  constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig, private stateService: ProjectsStateService) {
    super();
    this.stateService.accessToken$
      .pipe(
        takeWhile(() => this.isAlive),
        filter(token => token != null)
      )
      .subscribe(token => {
        this.config.credentials = { token: token };
        this.config.serviceUri = this.projectConfig.connectURI;
        this.connectObject = <ConnectObject>{
          origin: this.projectConfig.connectURI
        }
      });
  }

  listAllProjects() {
    return from(this.listProjects(this.connectObject));
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
