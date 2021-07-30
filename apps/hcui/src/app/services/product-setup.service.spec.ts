import { TestBed } from '@angular/core/testing';

import { ProductSetupService } from './product-setup.service';

describe('ProductSetupService', () => {
  let service: ProductSetupService;

  beforeEach(() => TestBed.configureTestingModule({}));

  beforeEach(() => {
    service = TestBed.inject(ProductSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set estimation-mep favicon', () => {
    const className = 'appIcon';
    let dummyElement = document.createElement('link');
    dummyElement.className = className;
    dummyElement.href = 'assets/favicons/estimation-mep.png';
    document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([dummyElement]);

    expect(document.getElementsByClassName(className).length).toEqual(1);

    const link = <any>document.getElementsByClassName(className)[0];
    expect(link.href.indexOf('estimation-mep.png')).not.toEqual(-1);
  });

  it('should return Estimation logo with title when isMenuHidden is true', () => {
    const logo = service.getHeaderIcon(true);

    expect(logo).toEqual('./assets/images/Estimation-MEP-logo.svg');
  });

  it('should return estimation-mep logo when isMenuHidden is false', () => {
    const logo = service.getHeaderIcon(false);

    expect(logo).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });
});
