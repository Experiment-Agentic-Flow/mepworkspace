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
  //private readonly _baseUrl: string = "https://mepapimanagement.azure-api.net/conversionserverless";
  private readonly _baseUrl: string = "https://dev-mepplatform.azure-api.net/conversionserverless"
  public hubConnection: HubConnection;
  pages: Subject<string> = new Subject<string>();
  pagesDone: Subject<string> = new Subject<string>();

  constructor(httpClient: HttpClient) {
    this._httpClient = httpClient;
  }

  getHubConnection(): Promise<HubConnection> {
    if (this.hubConnection) {
      return;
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

      this.hubConnection.on('pages', (data: any) => {
        this.pages.next(data);
      });

      this.hubConnection.on('pagesDone', (data: any) => {
        this.pagesDone.next(data);
      });

      return this.hubConnection;
    });
  }

  private getConnectionInfo(): Promise<SignalRConnectionInfo> {
    let requestUrl = `${this._baseUrl}/negotiate`;
    return this._httpClient.get<SignalRConnectionInfo>(requestUrl).toPromise<SignalRConnectionInfo>();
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
}