import { TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ActivatedRouteSnapshot } from '@angular/router';
import { EstimateWbsBreadcrumbResolver } from './estimate-wbs-breadcrumb.resolver';

describe('EstimateWbsBreadcrumbResolver', () => {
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
    const service = TestBed.inject(EstimateWbsBreadcrumbResolver);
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
      .mockReturnValueOnce('Estimate Breadcrumb')
      .mockReturnValueOnce('Area');

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/estimatewbs',
        name: 'Estimate Breadcrumb',
      },
      {
        path: '/estimatewbs',
        name: 'Area',
      },
    ];

    const service = TestBed.inject(EstimateWbsBreadcrumbResolver);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: { path: ':estimateWbsCategory' },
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
    jest.spyOn(transloco, 'translate').mockReturnValueOnce('Name').mockReturnValueOnce('Estimate Breadcrumb');

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/estimatewbs',
        name: 'Estimate Breadcrumb',
      },
    ];

    const service = TestBed.inject(EstimateWbsBreadcrumbResolver);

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
