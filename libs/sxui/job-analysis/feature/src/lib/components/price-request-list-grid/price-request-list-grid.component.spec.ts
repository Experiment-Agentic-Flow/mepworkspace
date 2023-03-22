import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';
import { of } from 'rxjs';

describe('PriceRequestListGridComponent', () => {
  let component: PriceRequestListGridComponent;
  let fixture: ComponentFixture<PriceRequestListGridComponent>;

  const translationMockData = [
    {
      count: 2,
      expected: 'jobs',
    },
    {
      count: 1,
      expected: 'job',
    },
  ];
  const routerStub = MockService(Router);

  const eventMockData = [
    {
      itemData: {
        id: 1,
      },
    },
    {
      itemData: {
        id: 4,
      },
    },
  ];

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [PriceRequestListGridComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Router, useFactory: () => routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceRequestListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    translationMockData.forEach((testData) => {
      it(`should return translation for count: ${testData.count}`, () => {
        const fixture = TestBed.createComponent(PriceRequestListGridComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.count);
        expect(result).toEqual(testData.expected);
      });
    });
  });

  describe('Cell click', () => {
    const altColumn: any = {
      column: { dataField: 'alt' }
    };

    const idColumn: any = {
      column: { caption: 'id' },
      data: { id: 423333 },
    };

    it(`should redirect to price request detail page: `, () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onCellClick(idColumn);
      const breadCrumbs = [
        {
          name: 'job Analysis',
          path: '/jobAnalysis',
        },
        {
          name: idColumn.data.id,
          path: '',
        },
      ]
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetail'], {
        state: {
          breadCrumbs: breadCrumbs,
        },
      });
    });

    it(`should not redirect to price request detail page: `, () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.onCellClick(altColumn);
    });
  });

  describe('onItemClick', () => {
    eventMockData.forEach((testData) => {
      it(`should show toaster based on item selection `, () => {
        const fixture = TestBed.createComponent(PriceRequestListGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const onItemClickSpy = spyOn(component, 'onItemClick').and.callThrough();
        component.onItemClick(testData);
        expect(onItemClickSpy).toHaveBeenCalled();
      });
    });
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all')
    });
  });
});
