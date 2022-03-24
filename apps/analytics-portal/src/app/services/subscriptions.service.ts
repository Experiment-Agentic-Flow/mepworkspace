import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../src/environments/environment';
import { SubscriptionModel } from '../models/subscription-model';
import { UpdateSubscriptionsModel } from '../models/update-subscriptions-model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionsService {

  private pageView = true;

  constructor(public http: HttpClient) { }

  public getSubscriptions(userId: string): Promise<any> {
    const appId = environment.appId;
    const url = environment.notificationServiceUrl + 'Subscription/Applications/' + appId + '/Users/' + userId;
    return this.http.get(url).toPromise();
  }

  public setSubscriptions(subscriptions: SubscriptionModel[], customerRole: string) {
    const updateSubscriptions = new Array();
    for (let i = 0; i < subscriptions.length; i++) {
      const updateModel = new UpdateSubscriptionsModel();
      updateModel.appId = environment.appId;
      updateModel.customerRole = customerRole;
      updateModel.isSubscribed = subscriptions[i].isSubscribed;
      updateModel.notificationId = subscriptions[i].notificationId;
      updateModel.userId = subscriptions[i].userId;
      updateSubscriptions.push(updateModel);
    }

    const url = environment.notificationServiceUrl + 'Subscription';

    return this.http.put(url, updateSubscriptions);
  }

  get showCloseIcons(): boolean {
    return this.pageView;
  }

  set showCloseIcons(newVal: boolean) {
    this.pageView = newVal;
  }

}
