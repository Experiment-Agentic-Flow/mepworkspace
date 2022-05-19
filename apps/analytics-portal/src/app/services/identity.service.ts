import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalService, ModalSize } from 'apps/analytics-portal/src/app/services/modal.service';
import { DataSharingComponent } from 'libs/shared/data-sharing/util/src/lib/components/data-sharing/data-sharing.component';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Observable, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../src/environments/environment';
import { LogoutReasons } from '../home/models/logout-reasons';
import { AuthExchangeResponseModel } from '../models/auth-exchange-response-model.model';
import { UserViewModel } from '../models/user-view-model';
import { ErrorService } from './error.service';
import { StateService } from './state.service';
import { StorageService } from './storage.service';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class IdentityService {
  public subscriptions: Subscription[] = [];
  public modalRef: BsModalRef;

  constructor(
    public stateService: StateService,
    public http: HttpClient,
    public storageService: StorageService,
    public userService: UserService,
    public router: Router,
    public errorService: ErrorService,
    public profilesService: ProfilesService,
    public modalService: ModalService
  ) { }

  public navigateToTIDLogin(finalRoute: string) {
    this.storageService.setRedirectUrl(finalRoute);
    const url = new URL(window.location.href);
    const isAutomation = url.searchParams.get('test_automation');
    if(isAutomation) {
      // eslint-disable-next-line max-len
      this.navigate(`${environment.tidUrl}/oauth/authorize?response_type=code&client_id=${environment.clientId}&redirect_uri=${location.origin + '/login'}&scope=openid ${environment.tidAppName}&identity_provider=trimble_automation`);
    }
    else {
      // eslint-disable-next-line max-len
      this.navigate(`${environment.tidUrl}/oauth/authorize?response_type=code&client_id=${environment.clientId}&redirect_uri=${location.origin + '/login'}&scope=openid ${environment.tidAppName}`);
    }
  }

  public navigate(url: string) {
    window.location.href = url;
  }

  public exchangeAuthCode(authCode: string): Observable<AuthExchangeResponseModel> {
    return this.http.post<AuthExchangeResponseModel>(
      `${environment.authenticationUrl}/authentications/v3/Authentication/${authCode}/${environment.productId}`, {}
    ).pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public async setUser(res: AuthExchangeResponseModel) {
    this.userService.getUserProfile(environment.appId, res.uuid).subscribe(
      (user: UserViewModel) => {
        this.stateService.setCurrentUser(user);
        this.incrementLoginCountAndDateForUser(user);
        this.licenseCheck();
      },
      async (error) => {
        switch (error.status) {
          case 404:
            this.handleUserNotFound(res);
            break;

          default:
            this.handleUserServiceError();
            break;
        }
      }
    );
  }

  public async initializeUser(res: AuthExchangeResponseModel) {
    // Check if User has set their Data Sharing Preference
    const userRelationsList = await this.getUserRelationsList();
    const dataSharingPreference = this.profilesService.accepted(userRelationsList);
    this.stateService.setDataSharingAccepted(dataSharingPreference);
    if( dataSharingPreference=== null) {
      this.modalService.hideAll();
      this.modalRef = this.modalService.show(DataSharingComponent, ModalSize.medium, true, {
        imagePath: '../../../../assets/images/backgrounds/data-sharing-background.png',
        logoPath: '../../../../assets/images/Logo-Construction-Analytics-RGB-Full-Horizontal@120.png',
        title: 'Welcome to Trimble Analytics',
        // eslint-disable-next-line max-len
        text: 'Construction Analytics is your organization\'s performance engine, calibrated to your needs.\n\nBenefit from real-time insights on item use trends, track project status, and more across your organization.  For contractor users only, by using Construction Analytics, you may be sharing certain project level information including company name, project name, company state, item number and details, and quantity with other Construction Analytics users in your organization and your preferred parts manufacturers.',
        buttonText: 'Get Started',
        consentRelationUuid: null,
        accepted: null,
        userUuid: this.stateService.currentUser.userId
      });
      this.subscriptions.push(this.modalRef.content.errorResponse.subscribe(
        () => this.errorService.navigateToErrorPage('The application encountered an error communicating with the Profile Service.')
      ));
      this.subscriptions.push(this.modalRef.content.acceptSubmitted.subscribe(() => this.dataSharingSubmitted(true)));
      this.subscriptions.push(this.modalRef.content.rejectSubmitted.subscribe(() => this.dataSharingSubmitted(false)));
    } else {
      this.navigateToRedirectUrl();
    }
    this.stateService.setIsAuthenticated(true);
    this.stateService.setHasValidToken(true);
    this.stateService.setIdToken(res.idToken);
    this.stateService.refreshNotifications();
    this.stateService.setTokenTimeout(moment(res.expires));
  }

  public handleUserNotFound(response: AuthExchangeResponseModel): void {
    this.createNewUser(response).subscribe((newUser: UserViewModel) => {
      this.stateService.setCurrentUser(newUser);
      this.licenseCheck();
    },
      async (error) => {
        this.licenseCheck();
      });
  }

  public handleUserServiceError(): void {
    this.errorService.navigateToErrorPage('An error was encountered while contacting the UserService');
  }

  public createNewUser(res: AuthExchangeResponseModel): Observable<UserViewModel> {
    const names = this.getFirstAndLastNameFromString(res.name);

    const user = new UserViewModel();
    user.userId = res.uuid;
    user.appId = environment.appId;
    user.firstName = names.firstName;
    user.lastName = names.lastName;
    user.email = res.email;
    user.piiFlag = false;
    user.tosAccepted = false;
    user.customerTosAccepted = false;
    user.lastLogin = new Date();
    user.loginCount = 1;

    return this.userService.postUserViewModel(user);
  }

  public getFirstAndLastNameFromString(name: string): any {
    name = name?.trim() ?? '';
    const array = name.split(/\s+/);
    const firstName = array[0];
    const lastName = name.slice(firstName.length).trim();

    return {
      firstName,
      lastName
    };
  }

  public incrementLoginCountAndDateForUser(user: UserViewModel): void {
    this.userService.postUpdateLoginCount(user.appId).subscribe();
  }

  public refreshAcessToken(callback: any = null): void {
    this.http.post<AuthExchangeResponseModel>(
      `${environment.authenticationUrl}/authentications/v3/Authentication/refresh/${this.stateService.accessToken}`, {}
    )
      .subscribe(res => {
        this.stateService.setIsAuthenticated(true);
        this.stateService.setHasValidToken(true);
        this.stateService.setAccessToken(res.accessToken);
        this.stateService.setTokenTimeout(moment(res.expires));
        this.stateService.setIdToken(res.idToken);

        if (callback) {
          callback();
        };
      },
      err => {
        this.errorService.navigateToErrorPage(`refreshAccessToken failed: '${err.message}'`);
      });
  }

  public logout() {
    this.stateService.setIsAuthenticated(false);
    const idTokenHint = this.stateService.idToken ? `id_token_hint=${this.stateService.idToken}&` : null;
    // eslint-disable-next-line max-len
    this.navigate(`${environment.tidUrl}/oauth/logout?${idTokenHint}post_logout_redirect_uri=${environment.postLogoutRedirectUri}`);
  }

  public licenseCheck(){
    if(this.stateService.currentUser.customerId === -1) {
      sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
      this.logout();
    }
  }

  public dataSharingSubmitted(preference: boolean) {
    this.stateService.setDataSharingAccepted(preference);
    this.modalRef.hide();
    this.navigateToRedirectUrl();
  }

  public navigateToRedirectUrl() {
    this.router.navigateByUrl(this.storageService.getRedirectUrl() === '/' ?
    this.stateService.getDefaultRouterPath() :
    this.storageService.getRedirectUrl(), {replaceUrl: true});
  }

  async getUserRelationsList() {
    return (await this.profilesService.getUserRelations(this.stateService.currentUser.userId).toPromise()).data;
  }
}
