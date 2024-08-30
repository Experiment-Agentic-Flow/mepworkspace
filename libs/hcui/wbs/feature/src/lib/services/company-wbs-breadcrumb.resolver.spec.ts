import { TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { CompanyWbsBreadcrumbResolver } from './company-wbs-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ActivatedRouteSnapshot } from '@angular/router';

describe('CompanyWbsBreadcrumbResolver', () => {
  const scope = [{ scope: 'wbs' }, { scope: 'test' }];
  beforeEach(() => {
    const wbsFacadeStub: WbsFacade = <any>{
      getRegionalWbsReferenceDataByTier() {},
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scope,
          },
          multi: true,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(CompanyWbsBreadcrumbResolver);
    expect(service).toBeTruthy();
  });

  it('should return the breadcrumbs for tags page', (done) => {
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.selectedCategory$ = of({
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'f1',
      industry: DiscriminatorIndustry.Electrical,
    });

    const transloco = TestBed.inject(TranslocoService);
    jest
      .spyOn(transloco, 'translate')
      .mockReturnValueOnce('Name')
      .mockReturnValueOnce('Company Breadcrumb')
      .mockReturnValueOnce('Area');

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/mycontent/companywbs',
        name: 'Company Breadcrumb',
      },
      {
        path: '/mycontent/companywbs',
        name: 'Area',
      },
    ];

    const service = TestBed.inject(CompanyWbsBreadcrumbResolver);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: { path: ':companyWbsCategory' },
    };

    let result: any;
    service.resolve(route).subscribe((res) => {
      result = res;
      expect(result).toEqual(expectedBreadcrumbsData);
      done();
    });
  });

  it('should return the breadcrumbs for category page', (done) => {
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.selectedCategory$ = of({
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'f1',
      industry: DiscriminatorIndustry.Electrical,
    });

    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'translate').mockReturnValue('Name');
    jest.spyOn(transloco, 'translate').mockReturnValue('Company Breadcrumb');

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/mycontent/companywbs',
        name: 'Company Breadcrumb',
      },
    ];

    const service = TestBed.inject(CompanyWbsBreadcrumbResolver);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: { path: '' },
    };

    let result: any;
    service.resolve(route).subscribe((res) => {
      result = res;
      expect(result).toEqual(expectedBreadcrumbsData);
      done();
    });
  });
});
