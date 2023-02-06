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

  it(`should provide the Schema Management menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.schemaManagement();
    expect(data.link).toEqual('/schemaManagement');
    expect(data.icon).toEqual('Group.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSchemaManagement');
  });
});
