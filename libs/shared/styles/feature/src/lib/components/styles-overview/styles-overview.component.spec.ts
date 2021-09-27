import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { StylesOverviewComponent } from './styles-overview.component';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';

describe('StylesOverviewComponent', () => {
  let component: StylesOverviewComponent;
  let fixture: ComponentFixture<StylesOverviewComponent>;
  const stylessFacadetub = {
    loadStyles: () => { },
    styles$: of(),
    isStylesLoaded$: of()
  };

  const stylesGridConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: ""
        },
        editing: {
          mode: ""
        },
        scrolling: {
          showScrollbar: "",
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: "test" }]
        },
        wordWrapEnabled: false,
        hoverStateEnabled: false,
      }
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StylesOverviewComponent],
      providers: [
        { provide: StylesFacade, useFactory: () => stylessFacadetub },
        { provide: StylesOverviewGridConfig, useFactory: () => stylesGridConfigMock }
      ]
    })
      .compileComponents();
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

      expect(component.gridOptions).toEqual(jasmine.objectContaining({
        sorting: {
          mode: "single"
        },
        editing: {
          mode: "cell"
        },
        scrolling: {
          showScrollbar: "onHover",
        },
        wordWrapEnabled: false,
        hoverStateEnabled: true,
      }));

    });
  });
  
  it('should assign observables from the stylesFacade on ngOnInit()', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.isStylesLoaded$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isStylesLoaded$).toEqual(stylesFacade.isStylesLoaded$);
  });

  it('should assign styles data to gridOptions dataSource', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.styles$ = of([{ "id": 132556, "name": "CUSTOM RANK", "pointStyle": "", "strokeWidth": 25, "highlighterWidth": 8, "linePattern": "Solid", "pointSize": 15, "lineColor": "", "highlighterColor": "" }])

    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    stylesFacade.styles$.subscribe(data => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

});