import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewSelectorComponent } from './view-selector.component';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('ViewSelectorComponent', () => {
  let component: ViewSelectorComponent;
  let fixture: ComponentFixture<ViewSelectorComponent>;
  let mepGridViewsFacade: MepGridViewsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    mepGridViewsFacade = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      saveMepGridViewSuccessEvent$: EMPTY,
    });
    spyOnAllFunctions(mepGridViewsFacade);

    stateService = MockService(StateService, {
      isGridEdited$: EMPTY,
      setGridEdited: () => {},
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      declarations: [ViewSelectorComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        MockModule(FormsModule), MockModule(NgSelectModule)
      ],
      providers: [
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacade },
        { provide: StateService, useValue: stateService },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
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

    mepGridViewsFacade.views$ = of([defaultView, view1, view2]);

    createComponent();

    const expectedResult = [
      {
        headerName: 'mepGridViewsFeature.viewSelector.systemViews',
        childItems: [defaultView],
        expanded: true,
      },
      {
        headerName: 'mepGridViewsFeature.viewSelector.myViews',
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
    mepGridViewsFacade.selectedView$ = of(view);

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

    expect(mepGridViewsFacade.setSelectedView).toHaveBeenCalledWith(view);
    expect(stateService.setGridEdited).toHaveBeenCalledWith(false);
  });

  it('should toggle view group', () => {
    const viewGroup = {
      headerName: 'mepGridViewsFeature.viewSelector.myViews',
      childItems: [],
      expanded: true,
    };

    createComponent();
    component.toggleViewGroup(viewGroup);

    expect(viewGroup.expanded).toBe(false);
  });

  it('should show toast message when view is saved', () => {
    const view = {
      id: 'view-id',
      name: 'User View',
      isDefaultView: false,
      gridConfig: {},
    };
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    mepGridViewsFacade.saveMepGridViewSuccessEvent$ = of(view);

    createComponent();

    mepGridViewsFacade.saveMepGridViewSuccessEvent$.subscribe((view) => {
    const message = translocoService.translate('quantityTakeoffFeature.views.viewSavedSuccessfully', {
        viewName: view.name,
      });
    expect(toastService.success).toHaveBeenCalledWith(message);
      
    })
  });
});
