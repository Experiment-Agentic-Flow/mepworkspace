import { Product } from '@hcworkspace/data-models/estimate-models';
import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductSetupService {
  readonly truEst = 'TRUEST';
  readonly trimmet = 'TRIMMET';

  readonly truEstProduct = 'truest';
  readonly trimbleProduct = 'trimble';
  readonly trimmetProduct = 'trimmet';

  constructor(@Inject(DOCUMENT) private document: HTMLDocument, private titleService: Title) {}

  setFavicon(product: string) {
    if (product === this.truEst) {
      this.titleService.setTitle('Estimation MEP');
      this.setFaviconByProduct([this.trimbleProduct, this.trimmetProduct], this.truEstProduct);
    }
    if (product === this.trimmet) {
      this.titleService.setTitle('Estimation');
      this.setFaviconByProduct([this.trimbleProduct, this.truEstProduct], this.trimmetProduct);
    }
  }

  getHeaderIcon(product: string, isMenuHidden: boolean): string {
    let logo = './assets/images/trimbleLogo.svg';
    if (product === this.truEst) {
      logo = isMenuHidden ? './assets/images/Estimation-MEP-logo.svg' : '../assets/images/blueMidBkg_logoOnly.svg';
    }
    if (product === this.trimmet) {
      logo = isMenuHidden
        ? './assets/images/Logo-Metrics-MEP-RGB-1C-White-Horizontal.svg'
        : './assets/images/trimmetLogoOnly.svg';
    }
    return logo;
  }

  getProduct(sku: string) {
    let product = '';
    if (sku != null) {
      const allSku: Product[] = environment.productSKUs.concat(environment.trialproductSKUs);
      const item = allSku.find((item) => item.sku === sku);
      product = item ? item.product : '';
    }
    return product;
  }

  setGenericPage() {
    this.titleService.setTitle('Trimble');
    this.setFaviconByProduct([this.truEstProduct, this.trimmetProduct], this.trimbleProduct);
  }

  setFaviconByProduct(searchProduct: string[], replaceProduct: string) {
    const items = this.document.getElementsByClassName('appIcon');
    for (let index = 0; index < items.length; index++) {
      const element = <HTMLElement>items[index];
      let path = element.getAttribute('href');
      searchProduct.forEach((product) => {
        if (path.indexOf(product) !== -1) {
          path = path.replace(product, replaceProduct);
          element.setAttribute('href', path);
        }
      });
    }
  }
}
