import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ViewSelectorComponent } from './view-selector.component';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { By } from '@angular/platform-browser';

describe('ViewSelectorComponent', () => {
  let component: ViewSelectorComponent;
  let fixture: ComponentFixture<ViewSelectorComponent>;
  let mepGridViewsFacade: MepGridViewsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    mepGridViewsFacade = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY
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
        NgSelectModule
      ],
      providers: [
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacade },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection()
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

  describe('view selector behavior based on disabled state', () => {
    it('should set disabled property on ng-select when disabled input is true', () => {
      // Arrange
      createComponent();
      component.disabled = true;
      fixture.detectChanges();

      // Act
      const ngSelect = fixture.debugElement.query(By.css('ng-select'));

      // Assert - verify the disabled property is bound correctly
      expect(ngSelect.componentInstance.disabled()).toBe(true);
    });

    it('should not set disabled property on ng-select when disabled input is false', () => {
      // Arrange
      createComponent();
      component.disabled = false;
      fixture.detectChanges();

      // Act
      const ngSelect = fixture.debugElement.query(By.css('ng-select'));

      // Assert
      expect(ngSelect.componentInstance.disabled()).toBe(false);
    });
  });
});
