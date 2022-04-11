/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router, RoutesRecognized } from '@angular/router';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, pairwise } from 'rxjs/operators';
import { environment } from '../../../src/environments/environment';
import { ConversationViewModel } from '../models/conversation-view-model';
import { CustomerRole } from '../models/customer-role';
import { NotificationViewModel } from '../models/notification-view-model';
import { UserViewModel } from '../models/user-view-model';
import { SpinnerMode } from '../shared/spinner/models/spinner-mode';
import { SpinnerComponent } from '../shared/spinner/spinner.component';
import { CustomerService } from './customer.service';
import { ErrorService } from './error.service';
import { MessageService } from './message.service';
import { ModalService, ModalSize } from './modal.service';
import { NotificationService } from './notification.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  public readonly accessToken$: Observable<string>;
  public readonly conversations$: Observable<ConversationViewModel[]>;
  public readonly currentUser$: Observable<UserViewModel>;
  public readonly hasValidToken$: Observable<boolean>;
  public readonly hideHeaderFooterAndNav$: Observable<boolean>;
  public readonly idToken$: Observable<string>;
  public readonly isAuthenticated$: Observable<boolean>;
  public readonly isProfitAiEligible$: Observable<boolean>;
  public readonly notifications$: Observable<NotificationViewModel[]>;
  public readonly unreadConversationCount$: Observable<number>;
  public readonly unreadNotificationCount$: Observable<number>;
  public readonly tokenTimeout$: Observable<moment.Moment>;
  public refreshTimer: any;
  public previousUrl = '/';

  public bsModalRef: BsModalRef = null;
  public refreshModalIsOpen = false;

  private readonly subjectCurrentUser = new BehaviorSubject<UserViewModel>(null);
  private readonly subjectAccessToken = new BehaviorSubject<string>(null);
  private readonly subjectSelectedRole = new BehaviorSubject<string>(null);
  private readonly subjectSelectedParentCustomerId = new BehaviorSubject<string>(null);
  private readonly subjectSelectedChildCustomerId = new BehaviorSubject<string>(null);
  private readonly subjectConversations = new BehaviorSubject<ConversationViewModel[]>([]);
  private readonly subjectHasValidToken = new BehaviorSubject<boolean>(false);
  private readonly subjectHideHeaderFooterAndNav = new BehaviorSubject<boolean>(false);
  private readonly subjectIdToken = new BehaviorSubject<string>(null);
  private readonly subjectIsAuthenticated = new BehaviorSubject<boolean>(false);
  private readonly subjectIsProfitAiEligible = new BehaviorSubject<boolean>(false);
  private readonly subjectNotifications = new BehaviorSubject<NotificationViewModel[]>([]);
  private readonly subjectUnreadConversationCount = new BehaviorSubject<number>(0);
  private readonly subjectUnreadNotificationCount = new BehaviorSubject<number>(0);
  private readonly subjectTokenTimeout = new BehaviorSubject<moment.Moment>(moment().add(1, 'hours'));

  constructor(private messageService: MessageService, private notificationService: NotificationService,
    private modalService: ModalService, public customerService: CustomerService, private router: Router,
    public storageService: StorageService) {
    this.accessToken$ = this.subjectAccessToken.asObservable();
    this.conversations$ = this.subjectConversations.asObservable();
    this.currentUser$ = this.subjectCurrentUser.asObservable();
    this.hasValidToken$ = this.subjectHasValidToken.asObservable();
    this.hideHeaderFooterAndNav$ = this.subjectHideHeaderFooterAndNav.asObservable();
    this.idToken$ = this.subjectIdToken.asObservable();
    this.isAuthenticated$ = this.subjectIsAuthenticated.asObservable();
    this.isProfitAiEligible$ = this.subjectIsProfitAiEligible.asObservable();
    this.notifications$ = this.subjectNotifications.asObservable();
    this.unreadConversationCount$ = this.subjectUnreadConversationCount.asObservable();
    this.unreadNotificationCount$ = this.subjectUnreadNotificationCount.asObservable();
    this.tokenTimeout$ = this.subjectTokenTimeout.asObservable();
  }


  public get accessToken(): string {
    return this.subjectAccessToken.getValue();
  }

  public get conversations(): ConversationViewModel[] {
    return this.subjectConversations.getValue();
  }

  public get currentUser(): UserViewModel {
    return this.subjectCurrentUser.getValue();
  }

  public get hideHeaderFooterAndNav(): boolean {
    return this.subjectHideHeaderFooterAndNav.getValue();
  }

  public get hasValidToken(): boolean {
    return this.subjectHasValidToken.getValue();
  }

  public get idToken(): string {
    return this.subjectIdToken.getValue();
  }

  public get isAuthenticated(): boolean {
    return this.subjectIsAuthenticated.getValue();
  }

  public get isProfitAiEligible(): boolean {
    return this.subjectIsProfitAiEligible.getValue();
  }

  public get notifications(): NotificationViewModel[] {
    return this.subjectNotifications.getValue();
  }

  public get tokenTimeout(): moment.Moment {
    return this.subjectTokenTimeout.getValue();
  }

  public get unreadNotificationCount(): number {
    return this.subjectUnreadNotificationCount.getValue();
  }

  public get unreadConversationCount(): number {
    return this.subjectUnreadConversationCount.getValue();
  }

  public updateConversationReadStatus(conversationId: number): void {
    const selectedNotification = this.conversations.filter(x => x.conversationId === conversationId);

    if (selectedNotification.length > 0) {
      selectedNotification[0].isRead = true;
      this.setUnreadConversationCount(this.conversations);
    }
  }

  public updateNotificationReadStatus(notificationLogId: string, userNotificationId: number): void {
    const selectedNotification = this.notifications.filter(x => x.notificationLogId === notificationLogId);

    if (selectedNotification.length === 0) {
      return;
    }

    if (!selectedNotification[0].isRead) {
      selectedNotification[0].isRead = true;
      this.notificationService.setNotificationReadStatus(notificationLogId, userNotificationId).subscribe(() => {
        this.setUnreadNotificationCount(this.notifications);
      });
    }
  }

  public refreshConversations(): void {
    const list: ConversationViewModel[] = this.messageService.getConversations();
    this.subjectConversations.next(list);
    this.setUnreadConversationCount(list);
  }

  public refreshNotifications(): void {
    this.notificationService.getNotifications().subscribe((list: NotificationViewModel[]) => {
      list = this.notificationService.getDisplayNotifications(list);
      this.subjectNotifications.next(list);
      this.setUnreadNotificationCount(list);
    }, (error: HttpErrorResponse) => {
      ErrorService.handleHttpErrorResponse(error);
    });
  }

  public showModalProgress(loadingText: string = '', spinnerMode = SpinnerMode.standard): void {
    this.bsModalRef = this.modalService.show(SpinnerComponent, ModalSize.small, true);
    this.bsModalRef.content.setSpinnerMode(spinnerMode);

    if (loadingText && loadingText.length) {
      this.bsModalRef.content.setLoadingText(loadingText);
    }
  }

  public hideModalProgress(): void {
    this.modalService.hide(this.bsModalRef);
  }

  public setAccessToken(accessToken: string) {
    this.subjectAccessToken.next(accessToken);
  }

  public setCurrentUser(user: UserViewModel) {
    this.subjectCurrentUser.next(user);
  }

  public setHasValidToken(hasValidToken: boolean) {
    this.subjectHasValidToken.next(hasValidToken);
  }

  public setHideHeaderFooterAndNav(hideHeaderFooterAndNav: boolean) {
    this.subjectHideHeaderFooterAndNav.next(hideHeaderFooterAndNav);
  }

  public setIdToken(idToken: string) {
    this.subjectIdToken.next(idToken);
  }

  public setIsAuthenticated(isAuthenticated: boolean) {
    this.subjectIsAuthenticated.next(isAuthenticated);
  }

  public setProfitAiEligibility(): void {
    this.subjectIsProfitAiEligible.next(this.getProfitAiEligibility());
  }

  public getProfitAiEligibility() {
    const user = this.currentUser;

    if (user !== null) {
      return user.enterpriseId !== 0;
    }

    return false;
  }

  public setTokenTimeout(expires: moment.Moment) {
    this.subjectTokenTimeout.next(expires);
  }

  public isDirty(initialViewModel: any, currentViewModel: any): boolean {
    const currentViewModelProperties = Object.getOwnPropertyNames(currentViewModel);

    for (let i = 0; i < currentViewModelProperties.length; i++) {
      const propertyName = currentViewModelProperties[i];

      // if values of same property are not equal, currentViewModel is dirty

      if (currentViewModel[propertyName] !== initialViewModel[propertyName]) {
        return true;
      }
    }

    return false;
  }

  public initBackButtonBehavior() {
    this.router.events
      .pipe(filter((evt: any) => evt instanceof RoutesRecognized), pairwise())
      .subscribe((events: RoutesRecognized[]) => {
        this.previousUrl = events[0].urlAfterRedirects;
      });
  }

  public getDefaultRouterPath(): string {
    const role = this.customerService.getCustomerRoleFromString(this.currentUser.customerRole);
    return role === CustomerRole.manufacturer ? '/home' : environment.defaultRouterPath;
  }

  public get effectiveRole(): string {
    if(this.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
      if (this.subjectSelectedRole.getValue() === null) {
        if(this.storageService.getReportRoleChoice() === null){
          this.subjectSelectedRole.next(this.currentUser.customerRole.toLowerCase());
        }
        else{
          this.subjectSelectedRole.next(this.storageService.getReportRoleChoice());
        }
      }
      return this.subjectSelectedRole.getValue();
    }
    else{
      return this.currentUser.customerRole;
    }
  }

  public setEffectiveRole(role: string){
    this.subjectSelectedRole.next(role);
  }

  public get effectiveParentCustomerId(): string {
    if(this.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
      if (this.subjectSelectedParentCustomerId.getValue() === null) {
        if(this.storageService.getReportParentCustomerId() === null){
          this.subjectSelectedParentCustomerId.next(this.currentUser.customerId.toString());
        }
        else{
          this.subjectSelectedParentCustomerId.next(this.storageService.getReportParentCustomerId());
        }
      }
      return this.subjectSelectedParentCustomerId.getValue();
    }
    else{
      return this.currentUser.customerId.toString();
    }
  }

  public setEffectiveParentCustomerId(parentCustomerId: string){
    this.subjectSelectedParentCustomerId.next(parentCustomerId);
  }

  public get effectiveChildCustomerId(): string {
    const child = this.subjectSelectedChildCustomerId.getValue();
    if(this.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
      if (this.subjectSelectedChildCustomerId.getValue() === null) {
        if(this.storageService.getReportChildCustomerId() === null){
          this.subjectSelectedChildCustomerId.next(this.currentUser.customerId.toString());
        }
        else{
          this.subjectSelectedChildCustomerId.next(this.storageService.getReportChildCustomerId());
        }
      }
      return this.subjectSelectedChildCustomerId.getValue();
    }
    else{
      return child ? child : this.currentUser.customerId.toString();
    }
  }

  public setEffectiveChildCustomerId(childCustomerId: string){
    this.subjectSelectedChildCustomerId.next(childCustomerId);
  }

  private setUnreadConversationCount(list: ConversationViewModel[]) {
    const unreadCount = list.filter(x => x.isRead === false).length;
    this.subjectUnreadConversationCount.next(unreadCount);
  }

  private setUnreadNotificationCount(list: NotificationViewModel[]) {
    const unreadCount = list.filter(x => x.isRead === false).length;
    this.subjectUnreadNotificationCount.next(unreadCount);
  }

}
