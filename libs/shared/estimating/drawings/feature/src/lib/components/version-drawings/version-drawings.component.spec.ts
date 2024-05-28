import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsComponent } from './version-drawings.component';
import { VersionDrawingsConfig } from './configuration/version-drawings.config';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../application-services/state.service';
import { EMPTY, Observable, of } from 'rxjs';



describe('VersionDrawingsComponent', () => {
  let component: VersionDrawingsComponent;
  let fixture: ComponentFixture<VersionDrawingsComponent>;
  let drawingsFacade: DrawingsFacade;
  let stateService: StateService;

  const versionDrawingsConfigMock = {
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
        paging: {
          pageSize: 0,
          enabled: false,
        },
        selectedRowKeys: [],
        onContentReady: undefined,
        selection: {
          mode: 'multiple',
          showRowSelector: true,
          showCheckBoxesMode: 'always',
          selectAllMode: 'allPages',
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: 'test' }],
        },
        hoverStateEnabled: false,
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        columns: [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }],
      };
    },
  };

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      activeSort$: EMPTY,
      busy$: of(false),
      convertingDrawings$: EMPTY,
      currentActiveAndInactiveDrawings$: EMPTY,
    });

    stateService = MockService(StateService, {
      userId$: EMPTY,
      selectedEstimate$: EMPTY,
      accessToken$: EMPTY,
      selectedProject$: EMPTY,
      enableTrimbleConnectProjects$: EMPTY,
      updateAnnotationsScale() {},
      updateEstimateItemsScale() {},
      clearSession() {},
      exportDrawings() {
        return Promise.resolve();
      },
      featureBatchDrawingVersioning$: of(false),
    });

    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsComponent,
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
        { provide: VersionDrawingsConfig, useFactory: () => versionDrawingsConfigMock },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('cancelVersionDrawingsModal', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.cancelVersionDrawingsModal();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
