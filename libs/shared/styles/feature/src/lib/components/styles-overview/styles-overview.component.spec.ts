import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { StylesOverviewComponent } from './styles-overview.component';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';
import DataSource from 'devextreme/data/data_source';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { LinePatternType, PointStyleType } from '@hcworkspace/data-models/estimate-models';
import { SpinnerDirective } from '@hcworkspace/shared/ui';

describe('StylesOverviewComponent', () => {
  let component: StylesOverviewComponent;
  let fixture: ComponentFixture<StylesOverviewComponent>;

  const stylesFacadeStub = {
    loadStyles: () => {},
    styles$: of(),
    isStylesLoaded$: of(),
    isPopupVisible$: of(),
    toggleCreateStyleDialog() {},
    isStyleSaving$: of(),
    createStyle: () => {},
  };

  const stylesGridConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: '',
        },
        editing: {
          mode: '',
        },
        scrolling: {
          showScrollbar: '',
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: 'test' }],
        },
        wordWrapEnabled: false,
        hoverStateEnabled: false,
      };
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [StylesOverviewComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: StylesOverviewGridConfig, useFactory: () => stylesGridConfigMock },
        { provide: TranslocoService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StylesOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          sorting: {
            mode: 'single',
          },
          editing: {
            mode: 'cell',
          },
          scrolling: {
            showScrollbar: 'onHover',
          },
          wordWrapEnabled: false,
          hoverStateEnabled: true,
        })
      );
    });
  });

  it('should assign observables from the stylesFacade on ngOnInit()', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.isStylesLoaded$ = of(false);
    stylesFacade.isStyleSaving$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isStylesLoaded$).toEqual(stylesFacade.isStylesLoaded$);
    expect(component.isStyleSaving$).toEqual(stylesFacade.isStyleSaving$);
  });

  it('should assign styles data to gridOptions dataSource', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.styles$ = of([
      {
        id: '132556',
        name: 'CUSTOM RANK',
        pointStyle: PointStyleType.Circle,
        strokeWidth: 25,
        highlighterWidth: 8,
        linePattern: LinePatternType.Dotted,
        pointSize: 15,
        lineColor: '',
        highlighterColor: '',
        transparency: 20,
        pointColor: '',
        fillColor: '',
      },
    ]);

    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    stylesFacade.styles$.subscribe((data) => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            {
              id: 132556,
              name: 'CUSTOM RANK',
              pointStyle: '',
              strokeWidth: 25,
              highlighterWidth: 8,
              linePattern: 'Solid',
              pointSize: 15,
              lineColor: '',
              highlighterColor: '',
            },
          ],
        },
      });
      fixture.detectChanges();

      const args = { toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(args.toolbarOptions.items[1]).toEqual({ location: 'before', name: 'searchPanel' });
    });

    it('should call createStyle when create button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'createStyle');

      const args = <any>{
        toolbarOptions: {
          items: [
            { location: 'before', name: 'searchPanel' },
            { location: 'after', name: 'createAction' },
          ],
        },
      };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      const item = args.toolbarOptions.items.find((x) => x.template === 'createAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });
  });

  it('should call toggleCreateStyleDialog() on style facade when onCreateStyleCanceled emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const stylesFacade = TestBed.inject(StylesFacade);
    const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

    component.onCreateStyleCanceled();
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  describe('createStyle', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

      component.createStyle();
      fixture.detectChanges();

      expect(expectedSpy).toHaveBeenCalled();
    });
  });

  it('should call createStyle() on styles facade when onStyleCreated emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;

    const style = <any>{
      name: 'test',
      pointStyle: PointStyleType.Cross,
      linePattern: LinePatternType.Solid,
      pointSize: 10,
      strokeWidth: 7,
      pointText: 'text',
      highlighterWidth: 20,
      pointColor: '#00437b',
      fillColor: '#009ad9',
      lineColor: '#00437b',
      highlighterColor: '#ffff00',
      transparency: 0,
    };
    const stylesFacade = TestBed.inject(StylesFacade);
    const expectedSpy = spyOn(stylesFacade, 'createStyle');

    component.onStyleCreated(style);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });
});
