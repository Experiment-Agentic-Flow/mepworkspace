import { ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';

import { PriceRequestListGridComponent } from './price-request-list-grid.component';
import { of } from 'rxjs';
import { DxDataGridModule } from 'devextreme-angular';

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
      imports: [TranslocoTestingModule, DxDataGridModule],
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

  describe('onRowDoubleClick', () => {
    const idColumn: any = {
      column: { caption: 'id' },
      data: { id: 423333 },
    };

    it(`should redirect to price request detail page: `, () => {
      const transloco = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onRowDoubleClick(idColumn);
      const breadCrumbs = [
        {
          id:"jobAnalysisLink",
          name: transloco?.translate(`jobAnalysis.jobAnalysisListGrid.jobAnalysis`),
          path: '/jobAnalysis',
        },
        {
          id:"jobAnalysisId",
          name: idColumn.data.id,
          path: '',
        },
      ]
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails'], {
        state: {
          breadCrumbs: breadCrumbs,
        },
      });
    });
  });

  describe('onDateFilterPreparing', () => {
    it('should set end date for data grid date filter',  fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100);
       const event = <any>{
        dataField: 'requested',
        parentType:'filterRow',
        placeholder: "Start",
        editorOptions: {
          onInitialized:jasmine.createSpy('onInitialized'),
          onValueChanged: jasmine.createSpy('onValueChanged')
        }
      };
      component.endDate = { option: jasmine.createSpy('option') };
      component.onDateFilterPreparing(event);

      const initializeEvent = { component: new Date() };
      event.editorOptions.onInitialized(initializeEvent);

      const changeEvent = { value: new Date(), component: { option: ()=>{return new Date()} } }; 
      event.editorOptions.onValueChanged(changeEvent);  

      expect(event.editorOptions.onInitialized).toEqual(jasmine.any(Function));
      expect(event.editorOptions.onValueChanged).toEqual(jasmine.any(Function));
      expect(component.startDate).toEqual(changeEvent.component.option());

    }));

    it('should set end date for data grid date filter',  fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceRequestListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      tick(100);
       const event = <any>{
        dataField: 'requested',
        parentType:'filterRow',
        placeholder: "End",
        editorOptions: {
          onInitialized:jasmine.createSpy('onInitialized'),
          onValueChanged: jasmine.createSpy('onValueChanged')
        }
      };
      component.startDate = { option: jasmine.createSpy('option') };
      component.onDateFilterPreparing(event); 

      const initializeEvent = { component: new Date() };
      event.editorOptions.onInitialized(initializeEvent);

      const changeEvent = { value: new Date(), component: { option: ()=>{return new Date()} } }; 
      event.editorOptions.onValueChanged(changeEvent); 

      expect(event.editorOptions.onInitialized).toEqual(jasmine.any(Function));
      expect(event.editorOptions.onValueChanged).toEqual(jasmine.any(Function));
      expect(component.endDate).toEqual(changeEvent.component.option());

    }));
  });
});
