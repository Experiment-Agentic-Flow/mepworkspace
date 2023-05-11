import { TestBed, inject } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { MenuDefinition } from './menu-definition';

describe('Service: MenuDefinition', () => {
  const translocoService = {};
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuDefinition, { provide: TranslocoService, useFactory: () => translocoService }],
    });
  });

  it('should create', inject([MenuDefinition], (service: MenuDefinition) => {
    expect(service).toBeTruthy();
  }));

  it(`should provide the takeoff menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.takeoff();
    expect(data.link).toEqual('/graphical-takeoff');
    expect(data.icon).toEqual('icon-takeoff.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuTakeoff');
  });
});
