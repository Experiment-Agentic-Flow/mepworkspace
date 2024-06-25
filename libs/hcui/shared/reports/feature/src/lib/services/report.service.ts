import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable()
export class ReportService {
  constructor(private httpClient: HttpClient) {}

  /**
   * @returns embed configuration
   */
  getEmbedConfig(endpoint: string): Observable<ConfigResponse> {
    return this.httpClient.get<ConfigResponse>(endpoint);
  }

  getQuotationEmbedConfig(reportName: string): Observable<ConfigResponse> {
    return of({
      Id: 'a3d45870-7df3-45f8-8e18-1c93f9773c27',
      EmbedUrl:
        'https://app.powerbi.com/rdlEmbed?reportId=a3d45870-7df3-45f8-8e18-1c93f9773c27&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImVtYmVkRmVhdHVyZXMiOnsidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d',         
      EmbedToken: {
        Token:
          'H4sIAAAAAAAEAC2Tx66DVgAF_-VtiUQHEykLei-mw-6aXi7YVEOUf89TlP2s5pz5-8cD1ziD8ufPn9DnwecE_pmbwdaLpOagCn92yHQeajUqcuKE1WEWTo30nbARm1CbFM0GeedhLzZ4e1-cCzYdzfWbMrf8mQVpgr4O5kxryjIxmHO-TD8tpQ-WgWxJts0Rx4ritpvpmwFt2cnVy-LTD8u1hCdVx2Af-_VCdBfya5hg0lLEl1XuO7LWwi3V1UF0-5O-OBkP0sViRbsOObtFngwUPT0ukWoTDz7pggQDWEpGwMVpZiqiD0fsysVeaz0VBChtSEoK_AjlLq4gsvrOy0KnO5PH289am2zZ09KW-XsLF5FMncYYyPtToiFCAxwKjuu8Xq9UnQgzmx7YKItLgJpuV4NOOo-mRWoeZ84sgniWrjZdrFVxN8zKDkffSo_wHb_8rXX1rLxAyfP94B_fdcghPMTq-7SsRcSpaMLI9djd4KkwtFjM6Gz543eWvwZCuDRmFcJzboLoDTpwOZlQsyhIIOKwb4uR-0kYgyd1RVcpvxcpLu5VRT4PbjtymFaMRSV3HVjPFZN87IrLbtH5EkaH0PTZF_pQthKif3NN3CTZqN8YgsbUXHteOLNGou1IM5Hk0hi0t4jjoNQ9TuorknJfHSqbp6AZWIS94iVY3fzFC5O2ynSLLjE0_DGRXbl7TAueYNVjxCytf0UbFqCCEiXOoxx8L7jpBOjaN0GnZuAp7-YXw5iisD383gvzlXodFQgJE8R4N6IIGg4Vj1skObF5mmWe_TxVV2Gunf_rr58_fsTlem-zWV2_N8deXtZKXLT9Dl6BI5r1D5DmJhe66F6LVGWp5rtusyxWXrFNUpW6_s1LUwicMrVtPK2hypF437UHj7HnvW5hJQ-541Owy1gLpnmoEMoXfT7DsE-oQgo3BnAEEmQOq0sTSO1tyG3sWm7GJhMjCjY5oc7l0cx-oHEodGa-flbfSmzjcAKfjOZ16NqnhjU3goWFtnBWgNMTYhBxBAB86GsSz-WMl5LuG7Fh693yHqCQl5XGEefEew_1ixL1PRlQanfUIFttgDreKIyE0cjLtEVR1ST9ZIpG85mQoulP8LFjNKDJbm6IE5h6mWPeHEj8Y0T56POGfD83EUaSdGjl6AqPuTL-13y922rR41_L6naVeyWVOBumIi27xdBbsPmPCrpmAtu-VL_YaF5CZa-Pt4zz1sYYWH4wuP5xR1cjGG_UzStm18-YKlIJbyXW23Ejf_sgVgYJvrke-VWUvZu-qf3P_Xjmx3mafBcxriBS2XbDeqUfhYV6OkFYxqVyhzG7_Fnejsd8d7WJ-NCe6q0PXhVEWlHyO1BJpIp6N7e_dVdcR_2awj3j1Y2y70Z4YBzQCN7xTd9CfXKMSsHvfiuiWcfzh_woJuZLzGJ32BjDjO1Er3SJ1aQKciWTg0mFOChfimNzgGZfCOVVxF2m6seQG4nTix1r8WnxR68hekFYsQRB9wRJTAmnx4bBaTOXXw8_JZ5Q5uLU4kRgDlneeOhCUTKN39pYOIR4WcH5q_mffwFyltK62gUAAA==.eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImV4cCI6MTcxOTMwNDI5NywiYWxsb3dBY2Nlc3NPdmVyUHVibGljSW50ZXJuZXQiOnRydWV9',
      },
    });
  }
}

export interface ConfigResponse {
  Id: string;
  EmbedUrl: string;
  EmbedToken: {
    Token: string;
  };
}
