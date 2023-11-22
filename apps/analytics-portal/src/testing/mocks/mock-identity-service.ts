import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AuthExchangeResponseModel } from '../../app/models/responses/auth-exchange-response-model.model';
import { UserViewModel } from '../../../src/app/models/user-view-model';
import { MockFactory } from '../mock-factory';
import { AccountViewModel } from '../../app/models/responses/account-view-model';
import { GetUserRelationsResponseModel } from 'libs/analytics-portal/data-sharing/src/lib/models/get-user-relations-response-model';


@Injectable({
  providedIn: 'root'
})
export class MockIdentityService {
  constructor() { }

  public navigateToTIDLogin(finalRoute: string): void {
  }

  public navigate(url: string): void {
  }

  public exchangeAuthCode(authCode: string): Observable<AuthExchangeResponseModel> {
    return of(new AuthExchangeResponseModel());
  }

  public async setUser(res: AuthExchangeResponseModel): Promise<void> {
  }

  public async initializeUser(res: AuthExchangeResponseModel): Promise<void> {
  }

  public handleUserNotFound(response: AuthExchangeResponseModel): void {
  }

  public handleUserServiceError(): void {
  }

  public async addCustomerIdClaims(): Promise<void> {
  }

  public createNewUser(res: AuthExchangeResponseModel): Observable<UserViewModel> {
    return of(MockFactory.getMockUserManufacturer());
  }

  public getFirstAndLastNameFromString(name: string): any {
    const user = MockFactory.getMockUserManufacturer();

    return {
      firstName: user.firstName,
      lastName: user.lastName
    };
  }

  public incrementLoginCountAndDateForUser(user: UserViewModel): void {
  }

  public refreshAcessToken(callback: any = null): void {
    if (callback) {
      callback();
    };
  }

  public logout(): void {
  }

  public getUserRelationsList() {
    return new GetUserRelationsResponseModel();
  }

  public createLicenseRequest(accountNumber: string, sku: string): Observable<boolean> {
    return of(true);
  }

  public setContractorLicense(company: AccountViewModel): number{
    return company.snowflakeId;
  }
}
