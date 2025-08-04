import { TestBed, inject } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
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

  it(`should provide the jobs menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.jobs();
    expect(data.link).toEqual('/jobs');
    expect(data.icon).toEqual('icon-estimates.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuJobs');
  });

  it(`should provide the drawings menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.drawings();
    expect(data.link).toEqual('/drawings');
    expect(data.icon).toEqual('icon-drawings.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuDrawings');
  });

  it(`should provide the graphicalTakeoff menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.graphicalTakeoff();
    expect(data.link).toEqual('/graphical-takeoff');
    expect(data.icon).toEqual('icon-takeoff.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuGraphicalTakeoff');
  });

  it(`should provide the settings menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.settings();
    expect(data.link).toEqual('/settings');
    expect(data.icon).toEqual('icon-settings.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSettings');
  });

  it(`should provide the projects menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.projects();
    expect(data.link).toEqual('/projects');
    expect(data.icon).toEqual('icon-project.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuProjects');
  });

  it(`should provide the attachment menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.attachments();
    expect(data.link).toEqual('/attachments');
    expect(data.icon).toEqual('icon-document-manager.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuDocumentManager');
  });


  it(`should provide the menu separator`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.separator();
    expect(data.isSeparator).toBeTruthy();
  });

  it(`should provide the models menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };
    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.models();
    expect(data.link).toEqual('/models');
    expect(data.icon).toEqual('icon-models.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuModels');
  });

  it(`should provide the quantityTakeoff menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };
    const definitions = TestBed.inject(MenuDefinition);

    const data = definitions.quantityTakeoff();
    
    expect(data.link).toEqual('/quantity-takeoff');
    expect(data.icon).toEqual('icon-takeoff.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuQuantityTakeoff');
  });

  it(`should provide the allJobs menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <T>'caption';
    };
    const definitions = TestBed.inject(MenuDefinition);

    const data = definitions.allJobs();
    
    expect(data.link).toEqual('/all-jobs');
    expect(data.icon).toEqual('icon-all-estimates.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuAllJobs');
  });

});
