import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';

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
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceRequestListGridComponent],
      providers: [{ provide: Router, useFactory: () => routerStub }],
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
      column: { caption: 'Alt' },
      data: { alt: 'Branch' },
    };

    const branchColumn: any = {
      column: { caption: 'Branch' },
      data: { branch: 'Branch' },
    };

    it(`should redirect to price request detail page: `, () => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onCellClick(branchColumn);
      const breadCrumbs = [
        {
          name: 'job Analysis',
          path: '/jobAnalysis',
        },
        {
          name: branchColumn.data.branch,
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
});
