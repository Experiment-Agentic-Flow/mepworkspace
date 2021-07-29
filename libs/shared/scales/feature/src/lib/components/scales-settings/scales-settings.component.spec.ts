import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { ScalesSettingsComponent } from './scales-settings.component';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';

describe('ScalesComponent', () => {
  let component: ScalesSettingsComponent;
  let fixture: ComponentFixture<ScalesSettingsComponent>;
  const scalesFacadetub = {
    isScalesLoaded$: of(),
    scales$: of(),
    scaleCreated$: of(),
    createScale() {}
  };

  const scalesGridConfigMock = {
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
          mode: "",
          rowRenderingMode: ""
        },
        remoteOperations: false,
        paging: {
          pageSize: 0,
          enabled: false,
        },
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
      imports: [TranslocoTestingModule],
      declarations: [ScalesSettingsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: ScalesFacade, useFactory: () => scalesFacadetub },
        { provide: ScalesSettingsGridConfig, useFactory: () => scalesGridConfigMock },
        { provide: TranslocoService },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScalesSettingsComponent);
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
          mode: "virtual",
          rowRenderingMode: "virtual"
        },
        paging: {
          pageSize: 25,
          enabled: true
        },
        wordWrapEnabled: false,
        hoverStateEnabled: true,
      }));

    });
  });

  it('should assign observables from the settingsFacade on ngOnInit()', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.isScalesLoaded$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isScalesLoaded$).toEqual(scalesFacade.isScalesLoaded$);
  });

  it('should assign scales data to gridOptions dataSource', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.scales$ = of([{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }])

    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    scalesFacade.scales$.subscribe(data => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [{ id: 132557, name: '1/39 = 1', screenLength: 1, screenLengthUoM: 'Inches', drawingLength: 5, drawingUoM: 'Meters', category: 'Metric' }],
        },
      });
      fixture.detectChanges();

      const args = { toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(args.toolbarOptions.items[2]).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });

  it('should call createScale() and subscribe the success from scaleCreated$ on onScaleCreated', () => {
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    const scale = <any>{
      name: 'data',
      drawingLengthUoM: {name: 'inches'},
      screenLengthUoM: {name: 'inches'}
    };
    const scalesFacade = TestBed.inject(ScalesFacade);
    const expectedSpy = spyOn(scalesFacade, 'createScale');
    scalesFacade.scaleCreated$ = of(true);
    component.onScaleCreated(scale);
    scalesFacade.scaleCreated$.subscribe((data: boolean) => {
      expect(component.popupVisible).toBeFalsy();
    })
    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should make popupVisible to false on onCreateScaleCanceled', () => {
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    component.onCreateScaleCanceled();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  describe('createScale', () => {
    it('should make popup visible', () => {
      const fixture = TestBed.createComponent(ScalesSettingsComponent);
      const component = fixture.componentInstance;
      component.createScale();
      fixture.detectChanges();
      expect(component.popupVisible).toBeTruthy();
    });
  });
});