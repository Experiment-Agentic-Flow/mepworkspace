import { inject, TestBed } from '@angular/core/testing';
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

  it('should provide the Company HVAC menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.companyHVAC();

    expect(data.link).toEqual('/home');
    expect(data.icon).toEqual('icon-company-hvac.svg');
    expect(data.items.length).toEqual(2);
    expect(data.id).toEqual('menuCompanyHVAC');
  });

  // Enable when projects is added
  // it(`should provide the Projects menu item`, () => {
  //   const transloco = TestBed.inject(TranslocoService);
  //   transloco.translate = <T>() => {
  //     return <any>'caption';
  //   };

  //   const definitions = TestBed.inject(MenuDefinition);
  //   const data = definitions.projects();
  //   expect(data.link).toEqual('/projects');
  //   expect(data.icon).toEqual('icon-project.svg');
  //   expect(data.items.length).toEqual(0);
  //   expect(data.id).toEqual('menuProjects');
  // });
});
