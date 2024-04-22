import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PreviousDrawingsComponent } from './previous-drawings.component';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';

describe('PreviousDrawingsComponent', () => {
  let component: PreviousDrawingsComponent;
  let fixture: ComponentFixture<PreviousDrawingsComponent>;
  let stateService: StateService;
  let drawingsFacade: DrawingsFacade;

  const previousDrawingsGridConfigMock = {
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
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    await TestBed.configureTestingModule({
      declarations: [
        PreviousDrawingsComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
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
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: PreviousDrawingsGridConfig, useFactory: () => previousDrawingsGridConfigMock },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(PreviousDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

 
});
