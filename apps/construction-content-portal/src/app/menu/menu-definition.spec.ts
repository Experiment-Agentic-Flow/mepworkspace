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

  it(`should provide the Job Management menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.jobManagement();
    expect(data.link).toEqual('/jobManagement');
    expect(data.icon).toEqual('Vector.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuJobManagement');
  });

  it(`should provide the Content Tools menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.contentTools();
    expect(data.link).toEqual('');
    expect(data.icon).toEqual('settings.svg');
    expect(data.items.length).toEqual(6);
    expect(data.id).toEqual('menuContentTools');
  });

  it(`should provide the Content Enhancement Requests menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.contentEnhancementRequest();
    expect(data.link).toEqual('');
    expect(data.icon).toEqual('requests.svg');
    expect(data.items.length).toEqual(7);
    expect(data.id).toEqual('menuContentEnhancementRequests');
  });
});
