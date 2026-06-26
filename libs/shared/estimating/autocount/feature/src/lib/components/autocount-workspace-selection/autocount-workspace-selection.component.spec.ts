import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchExtended, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Calculate, WorkspaceUtil } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountWorkspaceSelectionComponent } from './autocount-workspace-selection.component';

describe('AutocountWorkspaceSelectionComponent', () => {
  let component: AutocountWorkspaceSelectionComponent;
  let fixture: ComponentFixture<AutocountWorkspaceSelectionComponent>;

  let autocountFacade: AutocountFacade;
  let calculate: Calculate;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade, {
      uncountedMatches$: of([] as MatchExtended[]),
      updateSelectedMatches: jest.fn(),
    });

    calculate = MockService(Calculate, {
      getCanvasCoordsFromPatternCoords: jest.fn((x: number, y: number) => ({ x, y })),
    });

    workspaceUtil = MockService(WorkspaceUtil, {
      getWorkspaceForCanvasPoint: jest.fn(() => undefined),
    });

    await TestBed.configureTestingModule({
      imports: [
        AutocountWorkspaceSelectionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: Calculate, useValue: calculate },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  const buildMatch = (overrides: Partial<MatchExtended>): MatchExtended => {
    return {
      className: 'match',
      confidence: 0.8,
      counted: false,
      selected: false,
      centerX: 10,
      centerY: 20,
      ...overrides,
    } as MatchExtended;
  };

  function createComponent(searchResults: MatchExtended[], currentConfidence = 80) {
    autocountFacade.uncountedMatches$ = of(searchResults.filter((match) => !match.counted));

    fixture = TestBed.createComponent(AutocountWorkspaceSelectionComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('searchResults', searchResults);
    fixture.componentRef.setInput('searchId', 'search-id');
    fixture.componentRef.setInput('currentConfidence', currentConfidence);
    fixture.detectChanges();

    return component;
  }

  describe('workspace selection', () => {
    it('should hide workspace selection section when all matches resolve to unassigned', () => {
      // Arrange
      const matches = [buildMatch({ className: 'm1', centerX: 10 }), buildMatch({ className: 'm2', centerX: 20 })];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockReturnValue(undefined);

      // Act
      createComponent(matches, 100);

      // Assert
      expect(component.showWorkspaceSelectionSection()).toBe(false);
      expect(fixture.nativeElement.querySelector('.workspace-selection-header')).toBeNull();
      expect(component.workspaceRows()).toEqual([
        expect.objectContaining({ key: component.UNASSIGNED_WORKSPACE_KEY, uncountedCount: 2, selected: false }),
      ]);
    });

    it('should show workspace selection section when at least one workspace exists', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: true }),
        buildMatch({ className: 'm2', centerX: 20, selected: true }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace A' };
        }
        return undefined;
      });

      // Act
      createComponent(matches, 100);

      // Assert
      expect(component.showWorkspaceSelectionSection()).toBe(true);
      expect(component.hasAnyWorkspaceSelection()).toBe(true);
      expect(fixture.nativeElement.querySelector('.workspace-selection-header')).toBeTruthy();
      expect(component.workspaceRows().map((row) => row.key)).toEqual([
        component.UNASSIGNED_WORKSPACE_KEY,
        'Workspace A',
      ]);
    });

    it('should update selected matches when selecting all workspaces', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, confidence: 0.8 }),
        buildMatch({ className: 'm2', centerX: 20, confidence: 0.95 }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace A' };
        }
        return { label: 'Workspace B' };
      });

      // Act
      createComponent(matches, 90);
      component.toggleAllWorkspaceSelections(true);

      // Assert
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'm1', selected: false },
        { searchId: 'search-id', className: 'm2', selected: true },
      ] as MatchSelection[]);
    });

    it('should clear all workspace selections when deselecting all workspaces', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: true }),
        buildMatch({ className: 'm2', centerX: 20, selected: true }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => ({
        label: `Workspace ${x}`,
      }));

      // Act
      createComponent(matches, 80);
      component.toggleAllWorkspaceSelections(false);

      // Assert
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'm1', selected: false },
        { searchId: 'search-id', className: 'm2', selected: false },
      ] as MatchSelection[]);
    });

    it('should update selected matches when toggling a workspace row off', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: true }),
        buildMatch({ className: 'm2', centerX: 20, selected: true }),
        buildMatch({ className: 'm3', centerX: 21, selected: true }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace A' };
        }

        return { label: 'Workspace B' };
      });

      // Act
      createComponent(matches, 80);
      component.toggleWorkspaceSelection('Workspace A', false);

      // Assert
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'm1', selected: false },
        { searchId: 'search-id', className: 'm2', selected: true },
        { searchId: 'search-id', className: 'm3', selected: true },
      ] as MatchSelection[]);
    });

    it('should update selected matches when toggling a workspace row on', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: false }),
        buildMatch({ className: 'm2', centerX: 20, selected: true }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace A' };
        }

        return { label: 'Workspace B' };
      });

      // Act
      createComponent(matches, 80);
      component.toggleWorkspaceSelection('Workspace A', true);

      // Assert
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'm1', selected: true },
        { searchId: 'search-id', className: 'm2', selected: true },
      ] as MatchSelection[]);
    });

    it('should not preserve other workspaces that are not fully selected', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: false }),
        buildMatch({ className: 'm2', centerX: 20, selected: false }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace A' };
        }

        return { label: 'Workspace B' };
      });

      // Act
      createComponent(matches, 80);
      component.toggleWorkspaceSelection('Workspace A', true);

      // Assert
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'm1', selected: true },
        { searchId: 'search-id', className: 'm2', selected: false },
      ] as MatchSelection[]);
    });

    it('should show six rows in collapsed state and all rows when expanded', () => {
      // Arrange
      const matches = Array.from({ length: 7 }).map((_, index) =>
        buildMatch({ className: `m${index + 1}`, centerX: index + 1, centerY: index + 1 })
      );
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => ({
        label: `Workspace ${x}`,
      }));

      // Act
      createComponent(matches, 100);

      // Assert
      expect(component.shouldShowWorkspaceListToggle()).toBe(true);
      expect(component.visibleWorkspaceRows().length).toBe(6);
      expect(component.hiddenWorkspaceCount()).toBe(1);

      component.toggleWorkspaceListExpanded();
      fixture.detectChanges();

      expect(component.workspaceListExpanded()).toBe(true);
      expect(component.visibleWorkspaceRows().length).toBe(7);

      component.toggleWorkspaceListExpanded();
      fixture.detectChanges();

      expect(component.workspaceListExpanded()).toBe(false);
    });

    it('should group blank or null workspace labels as unassigned', () => {
      // Arrange
      const matches = [buildMatch({ className: 'm1', centerX: 10 }), buildMatch({ className: 'm2', centerX: 20 })];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: '   ' };
        }

        return null;
      });

      // Act
      createComponent(matches, 100);
      const rows = component.workspaceRows();

      // Assert
      expect(rows.length).toBe(1);
      expect(rows[0]).toEqual(
        expect.objectContaining({ key: component.UNASSIGNED_WORKSPACE_KEY, uncountedCount: 2, selected: false })
      );
    });

    it('should sort the unassigned row first even when it is discovered after named rows', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10 }),
        buildMatch({ className: 'm2', centerX: 20 }),
        buildMatch({ className: 'm3', centerX: 30 }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockImplementation(({ x }) => {
        if (x === 10) {
          return { label: 'Workspace B' };
        }

        if (x === 20) {
          return undefined;
        }

        return { label: 'Workspace A' };
      });

      // Act
      createComponent(matches, 100);

      // Assert
      expect(component.workspaceRows().map((row) => row.key)).toEqual([
        component.UNASSIGNED_WORKSPACE_KEY,
        'Workspace A',
        'Workspace B',
      ]);
    });

    it('should ignore counted matches when computing workspace rows', () => {
      // Arrange
      const matches = [
        buildMatch({ className: 'm1', centerX: 10, selected: true }),
        buildMatch({ className: 'm2', centerX: 10, counted: true, selected: true }),
      ];
      (workspaceUtil.getWorkspaceForCanvasPoint as jest.Mock).mockReturnValue({ label: 'Workspace A' });

      // Act
      createComponent(matches, 100);

      // Assert
      expect(component.workspaceRows()).toEqual([
        expect.objectContaining({ key: 'Workspace A', uncountedCount: 1, selected: true }),
      ]);
      expect(component.hasAnyWorkspaceSelection()).toBe(true);
    });
  });
});
