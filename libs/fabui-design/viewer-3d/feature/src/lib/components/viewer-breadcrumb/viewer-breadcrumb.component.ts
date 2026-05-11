/**
 * Viewer Focus Bar Component
 *
 * Displays a prominent top bar when the viewer is in a focus or creation mode.
 * Shows a "Focus Mode" label and a close button to exit.
 * The parent component uses the `isVisible` signal to conditionally apply
 * a focus-frame border around the viewer area.
 */

import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ViewerStateMachineService, ViewerState } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-viewer-breadcrumb',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './viewer-breadcrumb.component.html',
  styleUrl: './viewer-breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewerBreadcrumbComponent {
  private stateMachine = inject(ViewerStateMachineService);

  readonly isVisible = computed(() => {
    return this.stateMachine.currentState() !== ViewerState.Default;
  });

  readonly isFocusMode = computed(() => this.stateMachine.isFocusMode());
  readonly isCreationMode = computed(() => this.stateMachine.isCreationMode());

  readonly hasSubFocus = computed(() => this.stateMachine.assemblySubFocusId() !== null);

  readonly parentLabel = computed(() => this.stateMachine.focusedItemName());

  /** Middle segment when drilling into an assembly that sits under a work-package group. */
  readonly groupSegmentLabel = computed(() => this.stateMachine.assemblySubFocusGroupName());

  readonly barLabel = computed(() => {
    const subFocusName = this.stateMachine.assemblySubFocusName();
    if (subFocusName) return subFocusName;

    const name = this.stateMachine.focusedItemName();
    if (name) return name;

    if (this.isCreationMode()) return 'New Item';
    return 'Focus Mode';
  });

  /** Emitted after exiting so the parent can react. */
  readonly navigated = output<ViewerState>();

  onNavigateToParent(): void {
    this.stateMachine.clearAssemblySubFocus();
    this.navigated.emit(this.stateMachine.currentState());
  }

  onClose(): void {
    // If assembly sub-focus is active, just clear it (step back one level)
    if (this.stateMachine.assemblySubFocusId()) {
      this.stateMachine.clearAssemblySubFocus();
      this.navigated.emit(this.stateMachine.currentState());
      return;
    }

    // Exit focus/creation mode back to its parent panel mode.
    // For nested focus (e.g. AssemblyFocus inside WPFocus), step back one level.
    // The panel stays open, so we stop at the panel-level state (AssemblyMode / WorkPackageMode).
    const current = this.stateMachine.currentState();
    switch (current) {
      case ViewerState.WorkPackageFocus:
        this.stateMachine.exitWorkPackageFocus();
        break;
      case ViewerState.AssemblyFocus:
        this.stateMachine.exitAssemblyFocus();
        break;
      case ViewerState.WorkPackageCreation:
        this.stateMachine.exitWorkPackageCreation();
        break;
      case ViewerState.AssemblyCreation:
        this.stateMachine.exitAssemblyCreation();
        break;
      default:
        break;
    }

    this.navigated.emit(this.stateMachine.currentState());
  }
}
