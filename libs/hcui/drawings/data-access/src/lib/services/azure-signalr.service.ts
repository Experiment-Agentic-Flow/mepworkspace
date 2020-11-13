import { Injectable, OnInit } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Subject } from "rxjs";
import { HubConnection, HttpClient as HttpClientSignalR, HttpRequest as HttpRequestSignalR, HubConnectionBuilder, LogLevel } from '@aspnet/signalr';

export interface SignalRConnectionInfo {
  url: string,
  accessToken: string
}

@Injectable()
export class AzureSignalRService {

  private readonly _httpClient: HttpClient;
  // todo: change this
  private readonly _baseUrl: string = "http://localhost:7071/api";
  private hubConnection: HubConnection;
  messages: Subject<string> = new Subject<string>();

  constructor(httpClient: HttpClient) {
    this._httpClient = httpClient;
  }

  init() {
    if (this.hubConnection) {
      return;
    }

    this.getConnectionInfo().subscribe(info => {
      let options = {
        accessTokenFactory: () => info.accessToken,
        httpClient: this.getSignalRHttpClient()
      }

      this.hubConnection = new HubConnectionBuilder()
        .withUrl(info.url, options)
        .configureLogging(LogLevel.Information)
        .build();

      this.hubConnection.start().catch(err => console.error(err.toString()));

      this.hubConnection.on('notify', (data: any) => {
        this.messages.next(data);
      });
    });
  }

  private getConnectionInfo(): Observable<SignalRConnectionInfo> {
    let requestUrl = `${this._baseUrl}/negotiate`;
    return this._httpClient.get<SignalRConnectionInfo>(requestUrl);
  }

  getSignalRHttpClient() {
    return <HttpClientSignalR>{
      getCookieString: (url) => {
        return '';
      },

      post: (url, httpOptions: HttpRequestSignalR) => {
        var httpHeaders: HttpHeaders = new HttpHeaders();
        if (httpOptions.headers && httpOptions.headers !== undefined) {
          Object.entries(httpOptions.headers).forEach(itm => {
            httpHeaders = httpHeaders.append(itm[0], itm[1])
          });
          httpHeaders = httpHeaders.append('Skip-Intercept', 'true');
        }

        return this._httpClient.post(url, null, {
          headers: httpHeaders,
          withCredentials: false
        })
          .toPromise()
          .then(
            res => {
              return {
                statusCode: 200,
                statusText: null,
                content: JSON.stringify(res)
              };
            },
            err => err
          );
      }
    };
  }

  send(message: string): Observable<void> {
    let requestUrl = `${this._baseUrl}/message`;
    try {
      return this._httpClient.post(requestUrl, message).pipe(map((result: any) => { }));
    } catch (error) {
      console.log("Error azure signalr: " + error);
    }
  }
}