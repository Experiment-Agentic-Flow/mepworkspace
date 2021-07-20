import { TestBed } from '@angular/core/testing';

import { ProductSetupService } from './product-setup.service';
import { Title } from '@angular/platform-browser';

describe('ProductSetupService', () => {
  let service: ProductSetupService;

  const titleServiceStub: Title = <any>{
    setTitle() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: Title, useFactory: () => titleServiceStub }],
    })
  );

  beforeEach(() => {
    service = TestBed.inject(ProductSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set "Estimation MEP" title and favicon when product is TRUEST on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.inject(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setFavicon('TRUEST');

    expect(titleServiceSpy).toHaveBeenCalledWith('Estimation MEP');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link: HTMLLinkElement = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('estimation-mep.png')).not.toEqual(-1);
  });

  it('should set "Estimation MEP" title and estimation-mep favicon when product is TRIMMET on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.inject(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setFavicon('TRIMMET');

    expect(titleServiceSpy).toHaveBeenCalledWith('Estimation MEP');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link: HTMLLinkElement = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('estimation-mep.png')).not.toEqual(-1);
  });

  it('should set "Estimation MEP" title and estimation-mep favicon on setGenericPage', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.inject(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setGenericPage();

    expect(titleServiceSpy).toHaveBeenCalledWith('Estimation MEP');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('estimation-mep.png')).not.toEqual(-1);
  });

  it('should set estimation-mep favicon on setFaviconByProduct', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct(['trimble'], 'truest');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('estimation-mep.png')).not.toEqual(-1);
  });

  it('should not set estimation-mep favicon on setFaviconByProduct if the favicon is already the estimation-mep one', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct(['trimble'], 'truest');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href).toEqual(dummyElement.href);
  });

  it('should return estimation-mep logo when product is TRUEST and isMenuHidden is false', () => {
    const logo = service.getHeaderIcon('TRUEST', false);

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });

  it('should return Estimation logo with title when product is TRUEST and isMenuHidden is true', () => {
    const logo = service.getHeaderIcon('TRUEST', true);

    expect(logo).toEqual('./assets/images/Estimation-MEP-logo.svg');
  });

  it('should return trimmet logo when product is TRIMMET and isMenuHidden is false', () => {
    const logo = service.getHeaderIcon('TRIMMET', false);

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });

  it('should return trimmet logo with title when product is TRIMMET and isMenuHidden is true', () => {
    const logo = service.getHeaderIcon('TRIMMET', true);

    expect(logo).toEqual('./assets/images/Estimation-MEP-logo.svg');
  });

  it('should return trimble logo when product is not defined', () => {
    const logo = service.getHeaderIcon('', false);

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });

  it('should return TRUEST product when sku is SUB-TRUEST-12M', () => {
    const product = service.getProduct('SUB-TRUEST-12M');

    expect(product).toEqual('TRUEST');
  });

  it('should return TRUEST product when sku is SOF-TRUEST-TRIAL', () => {
    const product = service.getProduct('SOF-TRUEST-TRIAL');

    expect(product).toEqual('TRUEST');
  });

  it('should return TRIMMET product when sku is SUB-TRIMMET-BR-12M', () => {
    const product = service.getProduct('SUB-TRIMMET-BR-12M');

    expect(product).toEqual('TRIMMET');
  });

  it('should return TRIMMET product when sku is SOF-TRIMMET-BR-TRIAL', () => {
    const product = service.getProduct('SOF-TRIMMET-BR-TRIAL');

    expect(product).toEqual('TRIMMET');
  });

  it('should return empty string when sku is not found', () => {
    const product = service.getProduct('skusku');

    expect(product).toEqual('');
  });

  it('should return empty string when sku is null', () => {
    const product = service.getProduct(null);

    expect(product).toEqual('');
  });
});
