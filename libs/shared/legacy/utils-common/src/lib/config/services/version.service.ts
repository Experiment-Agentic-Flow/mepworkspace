import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class VersionService {
  public versionNumber: number;
  public deployedEnvironment: string;

  private _jsonURL = 'assets/version.json';

  constructor(private http: HttpClient) {
    this.getJSON().subscribe((data) => {
      this.versionNumber = data.Version;
      this.deployedEnvironment = data.Environment;
    });
  }

  public getJSON(): Observable<any> {
    return this.http.get(this._jsonURL);
  }
}
