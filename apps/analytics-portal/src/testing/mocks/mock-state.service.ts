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

import { Injectable } from '@angular/core';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConversationViewModel } from '../../../src/app/models/conversation-view-model';
import { NotificationViewModel } from '../../../src/app/models/notification-view-model';
import { UserViewModel } from '../../../src/app/models/user-view-model';
import { CustomerModel } from '../../app/models/customer-model';
import { CustomerRole } from '../../app/models/customer-role';
import { MockFactory } from '../mock-factory';

@Injectable({
  providedIn: 'root'
})
export class MockStateService {
  public readonly accessToken$: Observable<string>;
  public readonly dataSharingAccepted$: Observable<boolean>;
  public readonly conversations$: Observable<ConversationViewModel[]>;
  public readonly currentUser$: Observable<UserViewModel>;
  public readonly hasValidToken$: Observable<boolean>;
  public readonly hideHeaderFooterAndNav$: Observable<boolean>;
  public readonly idToken$: Observable<string>;
  public readonly isAuthenticated$: Observable<boolean>;
  public readonly notifications$: Observable<NotificationViewModel[]>;
  public readonly unreadConversationCount$: Observable<number>;
  public readonly unreadNotificationCount$: Observable<number>;
  public readonly tokenTimeout$: Observable<moment.Moment>;
  public readonly alerts$: Observable<AlertViewModel[]>;
  public refreshTimer: any;
  public bsModalRef: BsModalRef = null;
  public refreshModalIsOpen = false;
  public readonly settingClaims = new BehaviorSubject<boolean>(false);

  private readonly subjectCurrentUser = new BehaviorSubject<UserViewModel>(null);
  private readonly subjectAccessToken = new BehaviorSubject<string>(null);
  private readonly subjectDataSharingAccepted = new BehaviorSubject<boolean>(null);
  private readonly subjectSelectedRole = new BehaviorSubject<string>(null);
  private readonly subjectSelectedParentCustomer = new BehaviorSubject<CustomerModel>(null);
  private readonly subjectSelectedChildCustomer = new BehaviorSubject<CustomerModel>(null);
  private readonly subjectConversations = new BehaviorSubject<ConversationViewModel[]>([]);
  private readonly subjectHasValidToken = new BehaviorSubject<boolean>(false);
  private readonly subjectHasChildren = new BehaviorSubject<boolean>(false);
  private readonly subjectHideHeaderFooterAndNav = new BehaviorSubject<boolean>(false);
  private readonly subjectIdToken = new BehaviorSubject<string>(null);
  private readonly subjectIsAuthenticated = new BehaviorSubject<boolean>(false);
  private readonly subjectNotifications = new BehaviorSubject<NotificationViewModel[]>([]);
  private readonly subjectUnreadConversationCount = new BehaviorSubject<number>(0);
  private readonly subjectUnreadNotificationCount = new BehaviorSubject<number>(0);
  private readonly subjectTokenTimeout = new BehaviorSubject<moment.Moment>(moment().add(1, 'hours'));
  private readonly subjectAlerts = new BehaviorSubject<AlertViewModel[]>([]);


  constructor() {
    this.accessToken$ = this.subjectAccessToken.asObservable();
    this.dataSharingAccepted$ = this.subjectDataSharingAccepted.asObservable();
    this.conversations$ = this.subjectConversations.asObservable();
    this.currentUser$ = this.subjectCurrentUser.asObservable();
    this.hasValidToken$ = this.subjectHasValidToken.asObservable();
    this.hideHeaderFooterAndNav$ = this.subjectHideHeaderFooterAndNav.asObservable();
    this.idToken$ = this.subjectIdToken.asObservable();
    this.isAuthenticated$ = this.subjectIsAuthenticated.asObservable();
    this.notifications$ = this.subjectNotifications.asObservable();
    this.unreadConversationCount$ = this.subjectUnreadConversationCount.asObservable();
    this.unreadNotificationCount$ = this.subjectUnreadNotificationCount.asObservable();
    this.tokenTimeout$ = this.subjectTokenTimeout.asObservable();
    this.alerts$ = this.subjectAlerts.asObservable();

    this.subjectAccessToken.next('mockAccessToken');
    this.subjectCurrentUser.next(MockFactory.getMockUserManufacturer());
    this.subjectHasValidToken.next(true);
    this.subjectIdToken.next('mockIdToken');
    this.subjectIsAuthenticated.next(true);
  }

  public get accessToken(): string {
    return this.subjectAccessToken.getValue();
  }

  public get dataSharingAccepted(): boolean {
    return this.subjectDataSharingAccepted.getValue();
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

  public get hasChildren(): boolean {
    return this.subjectHasChildren.getValue();
  }

  public get idToken(): string {
    return this.subjectIdToken.getValue();
  }

  public get isAuthenticated(): boolean {
    return this.subjectIsAuthenticated.getValue();
  }

  public get alerts(): AlertViewModel[] {
    return this.subjectAlerts.getValue();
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

  public get effectiveRole(): string {
    return this.subjectSelectedRole.getValue();
  }

  public get effectiveParentCustomer(): CustomerModel{
    const ret = this.subjectSelectedParentCustomer.getValue();
    if(ret){
      return ret;
    }
    else{
      return {
        id: 0,
        name: 'UserCompany',
        role: CustomerRole.internal
      };
    }
  }

  public get effectiveChildCustomer(): CustomerModel{
    const ret = this.subjectSelectedChildCustomer.getValue();
    if(ret){
      return ret;
    }
    else{
      return {
        id: 0,
        name: 'UserCompany',
        role: CustomerRole.internal
      };
    }
  }

  public updateConversationReadStatus(): void {
  }

  public updateNotificationReadStatus(): void {
  }

  public refreshConversations(): void {
  }

  public refreshNotifications(): void {
  }

  public showModalProgress(): void {
  }

  public hideModalProgress(): void {
  }

  public setAccessToken(accessToken: string) {
    this.subjectAccessToken.next(accessToken);
  }

  public setDataSharingAccepted(preference: boolean) {
    this.subjectDataSharingAccepted.next(preference);
  }

  public setCurrentUser(user: UserViewModel) {
    this.subjectCurrentUser.next(user);
  }

  public setAlerts(alerts: AlertViewModel[]) {
    this.subjectAlerts.next(alerts);
  }

  public deleteAlert() {
  }

  public editAlert(){
  }

  public setHasValidToken(hasValidToken: boolean) {
    this.subjectHasValidToken.next(hasValidToken);
  }

  public setHasChildren(hasChildren: boolean) {
    this.subjectHasChildren.next(hasChildren);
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

  public setTokenTimeout(expires: moment.Moment) {
    this.subjectTokenTimeout.next(expires);
  }

  public setEffectiveRole(role: string){
    this.subjectSelectedRole.next(role);
  }

  public setEffectiveParentCustomer(parentCustomer: CustomerModel){
    this.subjectSelectedParentCustomer.next(parentCustomer);
  }

  public setEffectiveChildCustomer(childCustomer: CustomerModel){
    this.subjectSelectedChildCustomer.next(childCustomer);
  }

  public setSettingClaims(settingClaims: boolean) {
    this.settingClaims.next(settingClaims);
  }

  public isDirty(): boolean {
    return false;
  }
}
