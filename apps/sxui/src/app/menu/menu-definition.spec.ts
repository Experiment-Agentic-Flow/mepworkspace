import { inject, TestBed } from '@angular/core/testing';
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

  it(`should provide the Projects menu item`, () => {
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

  it('should provide the MyQuotesAndOrders menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.myQuotesAndOrders();

    expect(data.link).toEqual('orders/myquotesandorders');
    expect(data.icon).toEqual('icon-shopping-cart.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuMyQuotesAndOrders');
  });

  it('should provide the myBoms menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.myBoms();

    expect(data.link).toEqual('myboms');
    expect(data.icon).toEqual('icon-boms.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuMyBoms');
  });

  it('should provide the Search menu item', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.search();

    expect(data.link).toEqual('/search');
    expect(data.icon).toEqual('icon-search.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSearch');
  });

  it(`should provide the MyDistributors menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.myDistributors();
    expect(data.link).toEqual('/mydistributors');
    expect(data.icon).toEqual('truck_icon.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuMyDistributors');
  });

  it(`should provide the Manage contractors menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.contractorManagement();
    expect(data.link).toEqual('/managecontractors');
    expect(data.icon).toEqual('icon-contractor.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuContractorManagement');
  });

  it(`should provide the Job Analysis menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.jobAnalysis();
    expect(data.link).toEqual('/jobAnalysis');
    expect(data.icon).toEqual('icon-job-analysis.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menujobAnalysis');
  });

  it(`should provide the quotes and orders menu item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.quotesAndOrders();
    expect(data.link).toEqual('/quotesAndOrders');
    expect(data.icon).toEqual('icon-quotes-and-orders.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuQuotesAndOrders');
  });

  it(`should provide the price file processing item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.priceFileProcessing();
    expect(data.link).toEqual('/priceFileProcessing');
    expect(data.icon).toEqual('icon-price-file-processing.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuPriceFileProcessing');
  });

  it(`should provide the settings item`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'settings';
    };

    const definitions = TestBed.inject(MenuDefinition);
    const data = definitions.settings();
    expect(data.link).toEqual('/settings');
    expect(data.icon).toEqual('icon-settings.svg');
    expect(data.items.length).toEqual(0);
    expect(data.id).toEqual('menuSettings');
    expect(data.text).toEqual(transloco.translate('leftNavigation.settings'));
  });
});
