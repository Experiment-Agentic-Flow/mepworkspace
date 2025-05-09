import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { EstimateCloseoutQuotesComponent } from './estimate-closeout-quotes.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent, MEPGridHelperService } from '@hcworkspace/shared/user-interface/mep-grid';
import { ViewContainerRef } from '@angular/core';
import { fi } from 'date-fns/locale';

describe('EstimateCloseoutQuotesComponent', () => {

  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    const estimateCloseoutQuotesGridConfig = MockService(EstimateCloseoutQuotesGridConfig, {
      options: {
        columns: [],
        scrolling: { showScrollbar: 'onHover' },
        remoteOperations: false,
        editing: { mode: 'cell' },
        paging: { pageSize: 100 },
        height: '100%',
        width: '100%',
        toolbarOptions: {
          visible: true,
        }
      },
    } as any);
   

    const mepGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement() {},
    });

    TestBed.configureTestingModule({
      declarations: [
        EstimateCloseoutQuotesComponent,
        MockComponent(MEPGridComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [     
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimateCloseoutQuotesGridConfig, useValue: estimateCloseoutQuotesGridConfig },
        { provide: MEPGridHelperService, useValue: mepGridHelperService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call configureGridOptions', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      
      component.ngOnInit();

      expect(component.gridOptions.height).toEqual('100%');  
      expect(component.gridOptions.width).toEqual('100%');   
      expect(component.gridOptions.toolbarOptions.items[0].template).toEqual('deleteAction');       
      expect(component.gridOptions.toolbarOptions.items[1].template).toEqual('createAction');       
    });
  });

  describe('onContentReady', () => {
    it('should show the no items place holder when there are no rows', () => {
      const mepGridHelperService = TestBed.inject(MEPGridHelperService);
      jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;      
      component.mepGrid = { dxGrid: { instance: {} } } as any;

      component.onContentReady({} as any);
     
      expect(mepGridHelperService.replaceNoDataElement).toHaveBeenCalledWith(
        component.mepGrid.dxGrid.instance,
        expect.any(ViewContainerRef),
        component.noDataTextTemplate
      );
    });
  });
});
