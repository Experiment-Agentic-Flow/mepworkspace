import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewSelectorComponent } from './view-selector.component';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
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
        FormsModule,
        NgSelectModule
      ],
      providers: [
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacade },
        { provide: StateService, useValue: stateService },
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

  describe('disabled input', () => {
    it('should prevent viewSelectionChange from being called when ng-select is disabled', () => {
      // Arrange
      const view = {
        id: 'view-id',
        name: 'User View',
        isDefaultView: false,
        gridConfig: {},
      };
      createComponent();
      component.disabled = true;
      fixture.detectChanges();

      const viewSelectionChangeSpy = jest.spyOn(component, 'viewSelectionChange');

      // Act
      const ngSelect = fixture.debugElement.query(By.css('ng-select'));
      ngSelect.componentInstance.handleClearClick();
      ngSelect.componentInstance.open();
      fixture.detectChanges();

      // Assert - ng-select should be disabled and not allow interactions
      expect(ngSelect).toBeTruthy();
      expect(ngSelect.nativeElement.classList.contains('ng-select-disabled')).toBe(true);
      expect(viewSelectionChangeSpy).not.toHaveBeenCalled();
    });

    it('should allow viewSelectionChange to be called when ng-select is enabled', () => {
      // Arrange
      const view = {
        id: 'view-id',
        name: 'User View',
        isDefaultView: false,
        gridConfig: {},
      };
      createComponent();
      component.disabled = false;
      fixture.detectChanges();

      const viewSelectionChangeSpy = jest.spyOn(component, 'viewSelectionChange');

      // Act
      const ngSelect = fixture.debugElement.query(By.css('ng-select'));
      ngSelect.triggerEventHandler('change', view);
      fixture.detectChanges();

      // Assert
      expect(ngSelect).toBeTruthy();
      expect(ngSelect.nativeElement.classList.contains('ng-select-disabled')).toBe(false);
      expect(viewSelectionChangeSpy).toHaveBeenCalledWith(view);
    });
  });
});
