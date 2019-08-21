import { Component, OnInit, ElementRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TrialRequestError } from '@hcworkspace/persist';

export interface ClientVersion {
  Version: string;
  Environment: string;
}

@Component({
  selector: 'ui-version-banner',
  templateUrl: './ui-version-banner.component.html',
  styleUrls: ['./ui-version-banner.component.scss'],
  // Is this the right way to do this?  Relies on window which may not be available if pre-compiled.
  providers: [
    {provide: Location, useValue: window.location}
  ]
})
export class UiVersionBannerComponent implements OnInit {

  constructor(
    private _location: Location,
    private _httpClient: HttpClient,
    private _host: ElementRef) {
  }

  ngOnInit() {
    
    if(this._location.hostname == "localhost") {
      this.createLabel({ Environment: "local", Version: "none"});
      return;
    }

    this._httpClient
      .get<ClientVersion>(`${this._location.origin}/version.json`)
      .subscribe(
        data => {
          if(data.Environment == "dev")
            this.createLabel(data);
          else
            this.hide = true;
        },
        error => error.message
      );
  }

  private createLabel(version: ClientVersion) {
    this.version = `env: ${version.Environment} | ver: ${version.Version}`
  }

  hide = false;
  version: string;
}
