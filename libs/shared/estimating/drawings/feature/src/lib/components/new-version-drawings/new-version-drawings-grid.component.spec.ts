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
  });
 
});
