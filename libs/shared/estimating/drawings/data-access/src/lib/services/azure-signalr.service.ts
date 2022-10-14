import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Subject } from 'rxjs';
import {
  HubConnection,
  HttpClient as HttpClientSignalR,
  HttpRequest as HttpRequestSignalR,
  HubConnectionBuilder,
  LogLevel,
} from '@microsoft/signalr';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';

export interface SignalRConnectionInfo {
  url: string;
  accessToken: string;
}

@Injectable({
  providedIn: 'root',
})
export class AzureSignalRService {
  private hubConnection: HubConnection;

  messagesReceived: Map<string, Subject<any>> = new Map<string, Subject<any>>();

  constructor(private httpClient: HttpClient, private drawingsConfig: DrawingsDataAccessConfig) {}

  initializeHubConnection(): Promise<HubConnection> {
    if (this.hubConnection) {
      return new Promise((resolve, _) => resolve(this.hubConnection));
    }

    return this.getConnectionInfo().then(async (info) => {
      const options = {
        accessTokenFactory: () => info.accessToken,
        httpClient: this.getSignalRHttpClient(),
      };

      this.hubConnection = new HubConnectionBuilder()
        .withUrl(info.url, options)
        .configureLogging(LogLevel.Information)
        .build();

      this.hubConnection.keepAliveIntervalInMilliseconds = 1200000;
      this.hubConnection.serverTimeoutInMilliseconds = 1200000;
      this.hubConnection.start();

      return this.hubConnection;
    });
  }

  public connectTo(id: string) {
    if (this.hubConnection == null) {
      return;
    }
    this.messagesReceived.set(id, new Subject<any>());
    this.hubConnection.on(id, (data) => {
      const subject = this.messagesReceived.get(id);
      if (subject == null) {
        console.log(`No listener active for id: ${id}`);
        return;
      }

      subject.next(data);
    });

    return id;
  }

  public disconnectFrom(id: string) {
    if (this.hubConnection == null) {
      return;
    }

    this.hubConnection.off(id);
    this.messagesReceived.delete(id);
  }

  private getConnectionInfo(): Promise<SignalRConnectionInfo> {
    return this.httpClient
      .get<SignalRConnectionInfo>(this.drawingsConfig.azureSignalRConnectionInfoURI)
      .toPromise<SignalRConnectionInfo>();
  }

  private getSignalRHttpClient() {
    return <HttpClientSignalR>{
      getCookieString: (url) => {
        return '';
      },

      post: (url, httpOptions: HttpRequestSignalR) => {
        let httpHeaders: HttpHeaders = new HttpHeaders();
        if (httpOptions.headers && httpOptions.headers !== undefined) {
          Object.entries(httpOptions.headers).forEach((itm) => {
            httpHeaders = httpHeaders.append(itm[0], itm[1]);
          });
          httpHeaders = httpHeaders.append('skipIntercept', 'true');
        }

        return this.httpClient
          .post(url, null, {
            headers: httpHeaders,
            withCredentials: false,
          })
          .toPromise()
          .then(
            (res) => {
              return {
                statusCode: 200,
                statusText: null,
                content: JSON.stringify(res),
              };
            },
            (err) => err
          );
      },
    };
  }
}
