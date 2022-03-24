import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../src/environments/environment';
import { SubscriptionModel } from '../models/subscription-model';
import { UpdateSubscriptionsModel } from '../models/update-subscriptions-model';

import { SubscriptionsService } from './subscriptions.service';

describe('SubscriptionsService', () => {
  let service: SubscriptionsService;

  const testSubscriptionModel = new SubscriptionModel();
  testSubscriptionModel.userId = '1';
  testSubscriptionModel.appId = '1';
  testSubscriptionModel.notificationId = '1';
  testSubscriptionModel.isSubscribed = true;
  testSubscriptionModel.frequency = 'daily';
  testSubscriptionModel.notificationName = 'test';

  const mockHttpClient = {
    put: () => new BehaviorSubject(''),
    get: () => new BehaviorSubject([testSubscriptionModel])
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    TestBed.overrideProvider(HttpClient, {useValue: mockHttpClient});
    service = TestBed.inject(SubscriptionsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return subscriptions in a promise when getSubscriptions is called', () => {
    service.getSubscriptions('userid')
      .then((res) => expect(res).toEqual([testSubscriptionModel]));
  });

  it('should send a put request with the right data when setSubscriptions is called', () => {
    spyOn(service.http, 'put');

    service.setSubscriptions([testSubscriptionModel], 'test');

    const expected = [];
    const updateModel = new UpdateSubscriptionsModel();
    updateModel.appId = environment.appId;
    updateModel.customerRole = 'test';
    updateModel.isSubscribed = true;
    updateModel.notificationId = '1';
    updateModel.userId = '1';
    expected.push(updateModel);

    expect(service.http.put).toHaveBeenCalledWith(environment.notificationServiceUrl + 'Subscription', expected);
  });

  it('should set showCloseIcons to false if the subscription component loaded in the subscription shell component', () => {
    expect(service.showCloseIcons).toEqual(true);
    service.showCloseIcons = false;
    expect(service.showCloseIcons).toEqual(false);
  });
});
