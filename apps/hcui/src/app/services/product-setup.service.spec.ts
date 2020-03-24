import { TestBed } from '@angular/core/testing';

import { ProductSetupService } from './product-setup.service';
import { Title } from '@angular/platform-browser';

describe('ProductSetupService', () => {
  let service: ProductSetupService;

  const titleServiceStub: Title = <any>{
    setTitle() { }
  };

  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      { provide: Title, useFactory: () => titleServiceStub }
    ]
  }));

  beforeEach(() => {
    service = TestBed.get(ProductSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set "TruEst" title and favicon when sku is SUB-TRUEST-12M on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/trimbleFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setFavicon('SUB-TRUEST-12M');

    expect(titleServiceSpy).toHaveBeenCalledWith('TruEst');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link: HTMLLinkElement = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('truestFavicon.png')).not.toEqual(-1);
  });

  it('should set "TruEst" title and favicon when sku is SOF-TRUEST-TRIAL on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/trimbleFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    const service: ProductSetupService = TestBed.get(ProductSetupService);

    service.setFavicon('SOF-TRUEST-TRIAL');

    expect(titleServiceSpy).toHaveBeenCalledWith('TruEst');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('truestFavicon.png')).not.toEqual(-1);
  });

  it('should set "Estimation" title and trimble favicon when sku is SUB-TRIMMET-BR-12M on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/truestFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setFavicon('SUB-TRIMMET-BR-12M');

    expect(titleServiceSpy).toHaveBeenCalledWith('Estimation');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link: HTMLLinkElement = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('trimbleFavicon.png')).not.toEqual(-1);
  });

  it('should set "Estimation" title and trimble favicon when sku is SOF-TRIMMET-BR-TRIAL on setFavicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/truestFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setFavicon('SOF-TRIMMET-BR-TRIAL');

    expect(titleServiceSpy).toHaveBeenCalledWith('Estimation');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('trimbleFavicon.png')).not.toEqual(-1);
  });

  it('should set "Trimble" title and trimble favicon on setGenericPage', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/truestFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    service.setGenericPage();

    expect(titleServiceSpy).toHaveBeenCalledWith('Trimble');
    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('trimbleFavicon.png')).not.toEqual(-1);
  });

  it('should set trimble favicon on setFaviconByProduct', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/truestFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct('truest', 'trimble');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('trimbleFavicon.png')).not.toEqual(-1);
  });

  it('should not set trimble favicon on setFaviconByProduct if the favicon is already the trimble one', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/trimbleFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct('truest', 'trimble');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href).toEqual(dummyElement.href);
  });

  it('should set truest favicon on setFaviconByProduct', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/trimbleFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct('trimble','truest');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('truestFavicon.png')).not.toEqual(-1);
  });

  it('should not set truest favicon on setFaviconByProduct if the favicon is already the truest one', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/truestFavicon.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    service.setFaviconByProduct('trimble','truest');

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href).toEqual(dummyElement.href);
  });

  it('should return TruEst logo only when sku is SUB-TRUEST-12M and isMenuHidden is false', () => {
    const logo = service.getHeaderIcon('SUB-TRUEST-12M', false);

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });

  it('should return TruEst logo when sku is SOF-TRUEST-TRIAL and isMenuHidden is true', () => {
    const logo = service.getHeaderIcon('SOF-TRUEST-TRIAL', true);

    expect(logo).toEqual('../assets/images/blueMidBkg_hrz.svg');
  });

  it('should return trimble logo when sku is SUB-TRIMMET-BR-12M', () => {
    const logo = service.getHeaderIcon('SUB-TRIMMET-BR-12M', false);

    expect(logo).toEqual('./assets/images/trimbleLogo.svg');
  });

  it('should return trimble logo when sku is SOF-TRIMMET-BR-TRIAL', () => {
    const logo = service.getHeaderIcon('SOF-TRIMMET-BR-TRIAL', false);

    expect(logo).toEqual('./assets/images/trimbleLogo.svg');
  });

  it('should return trimble logo when sku is null', () => {
    const logo = service.getHeaderIcon(null, false);

    expect(logo).toEqual('./assets/images/trimbleLogo.svg');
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
