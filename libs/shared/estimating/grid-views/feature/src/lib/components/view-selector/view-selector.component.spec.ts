import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ViewSelectorComponent } from './view-selector.component';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ViewSelectorComponent', () => {
  let component: ViewSelectorComponent;
  let fixture: ComponentFixture<ViewSelectorComponent>;
  let gridViewsFacade: GridViewsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    gridViewsFacade = MockService(GridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
    });
    spyOnAllFunctions(gridViewsFacade);

    stateService = MockService(StateService, {
      isGridEdited$: EMPTY,
      setGridEdited: () => {},
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [
        ViewSelectorComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: GridViewsFacade, useValue: gridViewsFacade },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ViewSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set up view groups from state', () => {
    const defaultView = {
      id: 'default-id',
      name: 'Default',
      isDefaultView: true,
      gridConfig: {},
    };

    const view1 = {
      id: 'd-view',
      name: 'D View',
      isDefaultView: false,
      gridConfig: {},
    };

    const view2 = {
      id: 'a-view',
      name: 'A View',
      isDefaultView: false,
      gridConfig: {},
    };

    gridViewsFacade.views$ = of([defaultView, view1, view2]);

    createComponent();

    const expectedResult = [
      {
        headerName: 'gridViewsFeature.viewSelector.systemViews',
        childItems: [defaultView],
        expanded: true,
      },
      {
        headerName: 'gridViewsFeature.viewSelector.myViews',
        childItems: [view2, view1],
        expanded: true,
      },
    ];

    expect(component.viewGroups).toEqual(expectedResult);
  });

  it('should assign selected view from state', () => {
    const view = {
      id: 'view-id',
      name: 'User View',
      isDefaultView: false,
      gridConfig: {},
    };
    gridViewsFacade.selectedView$ = of(view);

    createComponent();

    expect(component.selectedView).toEqual(view);
  });

  it('should return isGridEdited$ from state', (done) => {
    stateService.isGridEdited$ = of(true);

    createComponent();

    component.isGridEdited$.subscribe((isGridEdited) => {
      expect(isGridEdited).toBe(true);
      done();
    });
  });

  it('should set selected view and set grid edited to false when the view is changed', () => {
    const view = {
      id: 'view-id',
      name: 'User View',
      isDefaultView: false,
      gridConfig: {},
    };

    createComponent();
    component.viewSelectionChange(view);

    expect(gridViewsFacade.setSelectedView).toHaveBeenCalledWith(view);
    expect(stateService.setGridEdited).toHaveBeenCalledWith(false);
  });

  it('should toggle view group', () => {
    const viewGroup = {
      headerName: 'gridViewsFeature.viewSelector.myViews',
      childItems: [],
      expanded: true,
    };

    createComponent();
    component.toggleViewGroup(viewGroup);

    expect(viewGroup.expanded).toBe(false);
  });

  describe('view selector behavior based on disabled state', () => {
    it('should expose disabled input as true when set', () => {
      createComponent();
      component.disabled = true;
      fixture.detectChanges();

      expect(component.disabled).toBe(true);
    });

    it('should expose disabled input as false when not set', () => {
      createComponent();
      component.disabled = false;
      fixture.detectChanges();

      expect(component.disabled).toBe(false);
    });
  });
});
