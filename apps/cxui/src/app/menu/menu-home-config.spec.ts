import { inject, TestBed } from '@angular/core/testing';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  fit('should get the home menu empty', () => {
       const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(0);
    expect(emissions[0].menuBottom.length).toEqual(0);
  });


});
