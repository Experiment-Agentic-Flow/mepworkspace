import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NewVersionDrawingsGridComponent } from './new-version-drawings-grid.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

describe('NewVersionDrawingsGridComponent', () => {
  let component: NewVersionDrawingsGridComponent;
  let fixture: ComponentFixture<NewVersionDrawingsGridComponent>;
  let drawingsFacade: DrawingsFacade;

  const newVersionDrawingsGridConfigMock = {
    getGridOptions() {
      return {
        keyExpr: '',
        showColumnLines: true,
        sorting: {
          mode: 'single',
        },
        editing: {
          allowUpdating: true,
        },
        scrolling: {
          showScrollbar: '',
          mode: '',
        },
        selection: {
          mode: '',
          showRowSelector : false,
        },
        toolbarOptions: {
          visible : false,
          items: [],
        },
        searchPanel : {
          visible : false,
          placeHolder: '',
        },
        selectedRowKeys: [],
        hoverStateEnabled: false,
        showColumnHeaders: true,
       };
    },
  };

  const partialExpectedGridOptions = {
    editing: {
      allowUpdating: false,
    },
    keyExpr: 'id',
    selection: {
      mode: 'single',
      showRowSelector : true,
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    selectedRowKeys: [],
    hoverStateEnabled: true,
    showColumnLines: false,
    showColumnHeaders: false,
    toolbarOptions: {
      visible : true,
      items: [],
    },
  };

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      currentActiveDrawings$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [
        NewVersionDrawingsGridComponent,
        MockComponent(MEPGridComponent),
      ],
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
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: NewVersionDrawingsGridConfig, useFactory: () => newVersionDrawingsGridConfigMock },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(NewVersionDrawingsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOninit', () => {
    it('should configure the grid options', () => {
      createComponent();

      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
    });

    it('should set the datasource to the current Active Drawings minus the selected drawings that are being compared', () => {
      createComponent();
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      component.selectedDrawings = [<any>
        { id: '1' }, 
        { id: '4' }
      ];
      drawingsFacade.currentActiveDrawings$ = of(<any>[
        { id: '1', isDigitalDrawing: true, hasAnnotations: false },
        { id: '2', isDigitalDrawing: false, hasAnnotations: false },
        { id: '3', isDigitalDrawing: true, hasAnnotations: true },
        { id: '4', isDigitalDrawing: true, hasAnnotations: false },
        { id: '5', isDigitalDrawing: false, hasAnnotations: false },
        { id: '6', isDigitalDrawing: true, hasAnnotations: false }

      ]);
      fixture.detectChanges();

      component.ngOnInit();

      expect(component.gridOptions.dataSource).toEqual([
        { id: '6', isDigitalDrawing: true, hasAnnotations: false }
      ]);
    });

  });
 
});
