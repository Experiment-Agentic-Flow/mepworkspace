import { Component, OnInit, ElementRef, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Ping {
  PingResponse: ClientVersion
}

export interface ClientVersion {
  Version: string;
  Environment: string;
}

// NOTE: (ED - 082119)  Could use Twine's LocationProvider or WindowProvider
// implementation at some point, if we ever promote it out of Twine libraries.
export abstract class BannerLocationProvider {
  abstract getLocation(): Location;
}

@Injectable()
export class WindowBannerLocationProvider extends BannerLocationProvider {
  getLocation(): Location {
    return window.location;
  }
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'ui-version-banner',
  templateUrl: './ui-version-banner.component.html',
  styleUrls: ['./ui-version-banner.component.scss'],
  // Is this the right way to do this?  Relies on window which may not be available if pre-compiled.
  providers: [
    { provide: BannerLocationProvider, useClass: WindowBannerLocationProvider }
  ]
})
export class UiVersionBannerComponent implements OnInit {

  hide = false;
  showInEnvironments = "develop, stg"
  client: ClientVersion;

  constructor(
    private _locationProvider: BannerLocationProvider,
    private _httpClient: HttpClient,
    private _host: ElementRef) {
  }

  ngOnInit() {
    const loc = this._locationProvider.getLocation();
    if (loc.hostname === "localhost") {
      this.client = { Version: "none", Environment: "local"};
      return;
    }

    this._httpClient
      .get<Ping>(`${this._locationProvider.getLocation().origin}/version.json`)
      .subscribe(
        data => {
          this.client = data.PingResponse;
          this.hide = !this.showInEnvironments.includes(data.PingResponse.Environment);
        },
        error => error.message
      );
  }
}
