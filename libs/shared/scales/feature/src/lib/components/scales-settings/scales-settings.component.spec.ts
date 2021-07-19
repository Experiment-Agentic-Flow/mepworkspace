import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { ScalesSettingsComponent } from './scales-settings.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';

describe('ScalesComponent', () => {
  let component: ScalesSettingsComponent;
  let fixture: ComponentFixture<ScalesSettingsComponent>;
   const scalesFacadetub = {
    isScalesLoading$: of(),
    scales$: of(),
    loadScales() { },
  };

  const scalesGridConfigMock = {
    getGridOptions() {
      return {
        editing: {
          mode: "",
        },
        sorting: {
          mode: ""
        },
        scrolling: {
          showScrollbar: ""
        },
        remoteOperations: false,
        paging: {
          pageSize: 0,
          enabled: false,
        },
        dataSource:{
         data: [{id: "test"}]
        },
        wordWrapEnabled: false,
        hoverStateEnabled: false,
      }
     
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ScalesSettingsComponent],
      providers: [
        { provide: ScalesFacade, useFactory: () => scalesFacadetub },
        { provide: TranslocoService },
        { provide: ScalesSettingsGridConfig, useFactory: () => scalesGridConfigMock }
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
  beforeEach(() => {
    fixture = TestBed.createComponent(ScalesSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(jasmine.objectContaining({
        editing: {
          mode: "cell",
        },
        sorting: {
          mode: "single"
        },
        scrolling: {
          showScrollbar: "onHover"
        },
        remoteOperations: true,
        paging: {
          pageSize: 100,
          enabled: true
        },
        wordWrapEnabled: false,
        hoverStateEnabled: true,
      }));

    });
  });

  it('should assign observables from the settingsFacade on ngOnInit()', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.isScalesLoading$ = of(false);
    spyOn(scalesFacade, 'loadScales');
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.isScalesLoading$).toEqual(scalesFacade.isScalesLoading$);
    expect(scalesFacade.loadScales).toHaveBeenCalled();
  });

  it('should assign scales data to gridOptions dataSource', () => {
    const scalesFacade = TestBed.inject(ScalesFacade);
    scalesFacade.scales$ = of([{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }])
   
    const fixture = TestBed.createComponent(ScalesSettingsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    scalesFacade.scales$.subscribe(data=>{
      expect(component.gridOptions.dataSource).toEqual(data);
    }
    )
  });

});