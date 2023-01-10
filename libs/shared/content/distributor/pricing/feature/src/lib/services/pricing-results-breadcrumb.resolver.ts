import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class PricingResultBreadcrumbResolver implements Resolve<any> {
  breadcrumbsData: any[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
      this.breadcrumbsData.push({ name: 'Pricing Results' });
      return this.breadcrumbsData;
  }
}
