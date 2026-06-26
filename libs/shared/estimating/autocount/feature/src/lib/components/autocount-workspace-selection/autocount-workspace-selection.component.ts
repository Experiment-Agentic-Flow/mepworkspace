import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchExtended, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Calculate, WorkspaceUtil } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoModule } from '@jsverse/transloco';

interface WorkspaceSelectionRow {
  key: string;
  uncountedCount: number;
  selected: boolean;
}

interface WorkspaceSelectionState {
  rows: WorkspaceSelectionRow[];
  hasWorkspaceRows: boolean;
  anySelected: boolean;
}

@Component({
  selector: 'mep-autocount-workspace-selection',
  imports: [TranslocoModule],
  templateUrl: './autocount-workspace-selection.component.html',
  styleUrls: ['./autocount-workspace-selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocountWorkspaceSelectionComponent {
  readonly UNASSIGNED_WORKSPACE_KEY = 'UNASSIGNED';
  private static readonly COLLAPSED_WORKSPACE_ROWS = 6;

  private readonly autocountFacade = inject(AutocountFacade);
  private readonly calculate = inject(Calculate);
  private readonly workspaceUtil = inject(WorkspaceUtil);

  readonly searchResults = input.required<MatchExtended[]>();
  readonly searchId = input.required<string>();
  readonly currentConfidence = input.required<number>();

  private readonly workspaceSelectionState = computed<WorkspaceSelectionState>(() => {
    const allMatches = this.searchResults();
    const uncountedMatches = this.uncountedMatches();
    const selectedMatchClassNames = new Map(
      uncountedMatches.filter((match) => match.selected).map((match) => [match.className, true])
    );

    const rowsByWorkspace = new Map<
      string,
      {
        uncountedCount: number;
        selectedUncountedCount: number;
      }
    >();

    allMatches.forEach((match) => {
      const key = this.getWorkspaceKey(match);
      const row = rowsByWorkspace.get(key) || {
        uncountedCount: 0,
        selectedUncountedCount: 0,
      };

      if (!match.counted) {
        row.uncountedCount += 1;
        if (selectedMatchClassNames.get(match.className)) {
          row.selectedUncountedCount += 1;
        }
      }

      rowsByWorkspace.set(key, row);
    });

    const rows = Array.from(rowsByWorkspace.entries())
      .map(
        ([key, row]): WorkspaceSelectionRow => ({
          key,
          uncountedCount: row.uncountedCount,
          selected: row.uncountedCount > 0 && row.selectedUncountedCount === row.uncountedCount,
        })
      )
      .sort((a, b) => {
        if (a.key === this.UNASSIGNED_WORKSPACE_KEY) {
          return -1;
        }
        if (b.key === this.UNASSIGNED_WORKSPACE_KEY) {
          return 1;
        }

        return a.key.localeCompare(b.key);
      });

    return {
      rows,
      hasWorkspaceRows: rows.some((row) => row.key !== this.UNASSIGNED_WORKSPACE_KEY),
      anySelected: rows.some((row) => row.selected),
    };
  });

  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);
  readonly workspaceRows = computed(() => this.workspaceSelectionState().rows);
  readonly showWorkspaceSelectionSection = computed(() => this.workspaceSelectionState().hasWorkspaceRows);
  readonly hasAnyWorkspaceSelection = computed(() => this.workspaceSelectionState().anySelected);
  readonly workspaceListExpanded = signal(false);
  readonly visibleWorkspaceRows = computed(() => {
    const rows = this.workspaceRows();
    if (this.workspaceListExpanded()) {
      return rows;
    }

    return rows.slice(0, AutocountWorkspaceSelectionComponent.COLLAPSED_WORKSPACE_ROWS);
  });
  readonly hiddenWorkspaceCount = computed(
    () => this.workspaceRows().length - AutocountWorkspaceSelectionComponent.COLLAPSED_WORKSPACE_ROWS
  );
  readonly shouldShowWorkspaceListToggle = computed(
    () => this.workspaceRows().length > AutocountWorkspaceSelectionComponent.COLLAPSED_WORKSPACE_ROWS
  );

  toggleWorkspaceListExpanded(): void {
    this.workspaceListExpanded.update((expanded) => !expanded);
  }

  toggleAllWorkspaceSelections(select: boolean): void {
    const selectedWorkspaceKeys = select ? this.getAllWorkspaceKeys() : new Set<string>();
    this.applySelectionChanges(this.currentConfidence(), selectedWorkspaceKeys);
  }

  toggleWorkspaceSelection(workspaceKey: string, isSelected: boolean): void {
    const selectedWorkspaceKeys = this.buildSelectedWorkspaceKeys(workspaceKey, isSelected);
    this.applySelectionChanges(this.currentConfidence(), selectedWorkspaceKeys);
  }

  private applySelectionChanges(confidenceThreshold: number, selectedWorkspaceKeys: Set<string>): void {
    const matchSelections = this.buildMatches(confidenceThreshold, selectedWorkspaceKeys);
    this.autocountFacade.updateSelectedMatches(matchSelections);
  }

  private getAllWorkspaceKeys(): Set<string> {
    const rows = this.workspaceRows();
    return new Set(rows.map((row) => row.key));
  }

  private buildSelectedWorkspaceKeys(workspaceKey: string, selected: boolean): Set<string> {
    const rows = this.workspaceRows();

    const selectedKeys = new Set<string>();
    for (const row of rows) {
      if (row.key === workspaceKey) {
        if (selected) {
          selectedKeys.add(row.key);
        }
        continue;
      }

      if (row.selected) {
        selectedKeys.add(row.key);
      }
    }

    return selectedKeys;
  }

  private buildMatches(confidenceThreshold: number, selectedWorkspaceKeys: Set<string>): MatchSelection[] {
    const matchSelections: MatchSelection[] = [];

    this.uncountedMatches().forEach((match) => {
      const confidencePercent = match.confidence * 100;
      const workspaceKey = this.getWorkspaceKey(match);
      matchSelections.push({
        searchId: this.searchId(),
        className: match.className,
        selected: selectedWorkspaceKeys.has(workspaceKey) && confidencePercent >= confidenceThreshold,
      });
    });
    return matchSelections;
  }

  private getWorkspaceKey(match: MatchExtended): string {
    const workspaceLabel = this.getWorkspaceLabel(match)?.trim();
    return workspaceLabel || this.UNASSIGNED_WORKSPACE_KEY;
  }

  private getWorkspaceLabel(match: MatchExtended): string {
    const canvasCoords = this.calculate.getCanvasCoordsFromPatternCoords(match.centerX, match.centerY);
    const workspace = this.workspaceUtil.getWorkspaceForCanvasPoint(canvasCoords);
    return workspace?.label;
  }
}
