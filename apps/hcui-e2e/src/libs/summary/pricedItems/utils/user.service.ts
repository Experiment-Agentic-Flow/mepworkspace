import { HttpService } from "./http.service";

export class UserService {
  private authUrl = 'https://dev-services.trimbleplatform.ninja/authentications/authentication';
  private authUrl2 = 'https://dev-services.trimbleplatform.ninja/authentications/v2/authentication';

  constructor(private httpService: HttpService) {}

  login(username: string, password: string) {
    return this.httpService.post<{ accessToken: string, uuid: string }>(this.authUrl, { userName: username, password });
  }

  chooseCustomer(customerId: string): Promise<void> {
    return this.httpService.post(`${this.authUrl2}/customer/${customerId}?sku=SUB-TRUEST-12M`);
  }  
}