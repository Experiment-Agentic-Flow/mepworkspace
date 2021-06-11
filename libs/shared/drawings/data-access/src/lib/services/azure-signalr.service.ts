import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Subject } from "rxjs";
import { HubConnection, HttpClient as HttpClientSignalR, HttpRequest as HttpRequestSignalR, HubConnectionBuilder, LogLevel } from '@aspnet/signalr';

export interface SignalRConnectionInfo {
  url: string,
  accessToken: string
}

@Injectable()
export class AzureSignalRService {

  private readonly _httpClient: HttpClient;
  private readonly _baseUrl: string = "https://dev-mepplatform.azure-api.net/notificationserverless/RequestConnection"
  private hubConnection: HubConnection;

  messagesReceived: Map<string, Subject<any>> = new Map<string, Subject<any>>();

  constructor(httpClient: HttpClient) {
    this._httpClient = httpClient;
  }

  initializeHubConnection(): Promise<HubConnection> {
    if (this.hubConnection) {
      return new Promise((resolve, _) => resolve(this.hubConnection));
    }

    return this.getConnectionInfo().then(info => {
      let options = {
        accessTokenFactory: () => info.accessToken,
        httpClient: this.getSignalRHttpClient()
      }

      this.hubConnection = new HubConnectionBuilder()
        .withUrl(info.url, options)
        .configureLogging(LogLevel.Information)
        .build();

      this.hubConnection.start().catch(err => console.error(err.toString()));

      return this.hubConnection;
    });
  }

  public connectTo(id: string) {
    this.messagesReceived.set(id, new Subject<any>());
    this.hubConnection.on(id, (data) => {

      let subject = this.messagesReceived.get(id);
      if (subject == null) {
        console.log(`No listener active for id: ${id}`);
        return;
      }

      subject.next(data);
    });

    return id;
  }

  public disconnectFrom(id: string) {
    this.hubConnection.off(id);
    this.messagesReceived.delete(id);
  }

  private getConnectionInfo(): Promise<SignalRConnectionInfo> {
    return this._httpClient.get<SignalRConnectionInfo>(this._baseUrl).toPromise<SignalRConnectionInfo>();
  }

  private getSignalRHttpClient() {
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
          httpHeaders = httpHeaders.append('skipIntercept', 'true');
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
}