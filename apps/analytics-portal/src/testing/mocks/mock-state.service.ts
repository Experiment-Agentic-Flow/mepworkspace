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
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConversationViewModel } from '../../../src/app/models/conversation-view-model';
import { NotificationViewModel } from '../../../src/app/models/notification-view-model';
import { UserViewModel } from '../../../src/app/models/user-view-model';
import { MockFactory } from '../mock-factory';

@Injectable({
  providedIn: 'root'
})
export class MockStateService {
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

  constructor() {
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

    this.subjectAccessToken.next('mockAccessToken');
    this.subjectCurrentUser.next(MockFactory.getMockUserManufacturer());
    this.subjectHasValidToken.next(true);
    this.subjectIdToken.next('mockIdToken');
    this.subjectIsAuthenticated.next(true);
    this.subjectIsProfitAiEligible.next(true);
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

  public get effectiveRole(): string {
    return this.subjectSelectedRole.getValue();
  }

  public get effectiveParentCustomerId(): string{
    return this.subjectSelectedParentCustomerId.getValue();
  }

  public get effectiveChildCustomerId(): string{
    return this.subjectSelectedChildCustomerId.getValue();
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

  public getProfitAiEligibility(): boolean {
    return true;
  }

  public setTokenTimeout(expires: moment.Moment) {
    this.subjectTokenTimeout.next(expires);
  }

  public setEffectiveRole(role: string){
    this.subjectSelectedRole.next(role);
  }

  public setEffectiveParentCustomerId(parentCustomerId: string){
    this.subjectSelectedParentCustomerId.next(parentCustomerId);
  }

  public setEffectiveChildCustomerId(childCustomerId: string){
    this.subjectSelectedChildCustomerId.next(childCustomerId);
  }

  public isDirty(): boolean {
    return false;
  }
}
