---
issueKey: HON-36059
issueType: Story
summary: Add delayed, centered loading spinner overlay to Assistant in Livecount
priority: Medium
---

**Overview**
- Add a user-friendly loading spinner overlay to the Assistant feature in the Livecount app. The spinner must appear only after a 1s delay to avoid flicker for fast operations, be visually centered as an overlay, and be implemented as a frontend-only change under apps/livecount/src/app/features/assistant/.

**Background**
- Users reported flickering loading indicators when the Assistant performs quick operations. The goal is to reduce visual noise by introducing a short delay before showing the spinner, while ensuring long-running operations still show a clear loading state.

**Requirements**
- Functional:
  - Show a global overlay spinner for Assistant-related async operations started from the assistant UI.
  - Delay showing the spinner by 1 second; if the operation completes before 1s, do not show the spinner.
  - Ensure the spinner blocks interaction beneath it (modal overlay), but preserves keyboard accessibility (Escape to cancel if applicable).
  - Placement: center of the viewport and cover the Assistant area; handle small viewports responsively.
- Non-functional:
  - Minimal runtime overhead and no backend changes.
  - Implementation must be testable (unit + e2e) and maintainable within the existing Livecount Assistant code.
  - Styling must match workspace design tokens where available.

**UX / Design**
- Spinner placement: centered in the viewport with a semi-opaque backdrop covering the Assistant area or full viewport when Assistant is in focus.
- Visual: use existing `mep-spinner` directive from `@hcworkspace/shared/user-interface/mep-spinner` library (medium size, centre position).
- Behavior: fade-in the overlay quickly when shown and fade out on complete. Do not flash for operations under 1s.
- Accessibility: the `mep-spinner` directive provides visual loading indication; wrap in a container with `role="status"` and `aria-live="polite"` for screen readers.

**Implementation**
- Files to change (suggested):
  - apps/livecount/src/app/features/assistant/assistant.component.ts (import mep-spinner module, inject loading service)
  - apps/livecount/src/app/features/assistant/assistant.component.html (add mep-spinner directive with async pipe)
  - apps/livecount/src/app/features/assistant/assistant.component.scss (minimal overlay styles)
  - Create: apps/livecount/src/app/features/assistant/loading.service.ts (delayed visibility logic)

- Approach:
  - Implement a small loading service (or extend existing) that exposes a `loading$` observable which applies a 1s delay before emitting `true` when an operation begins, and immediately emits `false` when it completes.
  - The component template subscribes with the `async` pipe and renders a centered overlay only when `loading$` is true.

- Angular code snippets:

loading.service.ts (new file - shared service with delay logic)

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, timer } from 'rxjs';
import { distinctUntilChanged, switchMap, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _activeCount = 0;
  private _loading$ = new BehaviorSubject<boolean>(false);

  // Expose observable that delays showing spinner by 1s, hides immediately
  readonly delayedVisible$: Observable<boolean> = this._loading$.pipe(
    distinctUntilChanged(),
    switchMap(isLoading => isLoading ? timer(1000).pipe(map(() => true)) : of(false))
  );

  begin(): void {
    this._activeCount++;
    if (this._activeCount === 1) {
      this._loading$.next(true);
    }
  }

  end(): void {
    this._activeCount = Math.max(0, this._activeCount - 1);
    if (this._activeCount === 0) {
      this._loading$.next(false);
    }
  }
}

assistant.component.ts (updated to use mep-spinner + loading service)

import { Component } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LoadingService } from './loading.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-assistant',
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './assistant.component.html',
  styleUrls: ['./assistant.component.scss']
})
export class AssistantComponent {
  constructor(public loadingService: LoadingService) {}

  startAction(): void {
    this.loadingService.begin();
    this.doAsyncWork()
      .then(() => {})
      .catch(() => {})
      .finally(() => this.loadingService.end());
  }

  private async doAsyncWork(): Promise<void> {
    // call assistant API or run logic
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
}

assistant.component.html (using mep-spinner directive)

<div class="assistant-root" [mepSpinner]="loadingService.delayedVisible$ | async" 
     [mepSpinnerSize]="'medium'" 
     [mepSpinnerPosition]="'centre'"
     role="status" 
     aria-live="polite">
  <!-- assistant UI here -->
</div>

assistant.component.scss (minimal styles - mep-spinner provides spinner visuals)

.assistant-root {
  position: relative; /* Required for mep-spinner positioning */
  min-height: 200px; /* Ensure sufficient height for centered spinner */
}

// mep-spinner directive handles all spinner styles and overlay backdrop automatically

- Key implementation notes:
  - The `mep-spinner` directive applies directly to the host element (`.assistant-root`)
  - The directive creates its own overlay backdrop and spinner elements dynamically
  - Import `SharedUserInterfaceMepSpinnerModule` from `@hcworkspace/shared/user-interface/mep-spinner`
  - The `LoadingService` uses reference counting to support overlapping async operations correctly
  - Directive is controlled via boolean binding: `[mepSpinner]="loadingService.delayedVisible$ | async"`

- Migration plan:
  1. Create `loading.service.ts` with delay logic and unit tests.
  2. Update `assistant.component.ts` to import `SharedUserInterfaceMepSpinnerModule` and inject `LoadingService`.
  3. Update `assistant.component.html` to apply `mepSpinner` directive to root element.
  4. Update `assistant.component.scss` with minimal positioning styles.
  5. Add unit tests for service delay behavior and component template integration.
  6. Run e2e smoke test for Livecount Assistant.
  7. Peer review and merge (feature flag optional).

**Testing**
- Unit tests:
  - Test `LoadingService.delayedVisible$` emits `false` immediately when begin/end cycle completes before 1s.
  - Test `LoadingService.delayedVisible$` emits `true` after ~1s when operation is still active.
  - Test reference counting: multiple `begin()` calls followed by matching `end()` calls.
  - Verify template applies `mepSpinner` directive correctly and binds to `delayedVisible$`.
- E2E:
  - Simulate a quick assistant call (<1s) and assert spinner does not appear.
  - Simulate a long assistant call (>1s) and assert spinner appears, is centered, and blocks input beneath.
- Manual test steps:
  1. Launch Livecount app (npx nx serve livecount).
  2. Open Assistant and trigger a fast action; confirm no spinner appears.
  3. Trigger a slow action (or throttle network) and confirm centered spinner and backdrop.
  4. Test keyboard navigation and screen reader announcements when spinner appears.

**Security**
- No backend changes; spinner overlay is UI-only.
- The `mep-spinner` directive is a trusted workspace library; no external assets or untrusted markup.
- The directive handles z-index automatically; verify it does not interfere with authentication modals.

**Rollout**
- Deploy as a normal frontend release for Livecount. Prefer feature flagging if uncertain about UX impact.
- Monitor error rates and UX feedback post-deploy for increased complaints about blocked interactions.

**Risks**
- If operations incorrectly leave `loading` stuck `true`, the UI could remain blocked — mitigate by robust try/finally, service reference counting, and timeout safeguards.
- Mobile viewport issues: ensure overlay works on small screens and does not hide essential system UI.

**Acceptance Criteria**
- Spinner overlay appears only for operations lasting >1s and is centered and modal.
- No spinner is shown for operations completing <1s.
- Uses existing `mep-spinner` directive from shared UI library.
- `LoadingService` correctly handles reference counting for overlapping operations.
- Unit and e2e tests added and passing.
- Code exists under `apps/livecount/src/app/features/assistant/` and follows styling guidelines.

**Notes**
- The `mep-spinner` directive is a shared workspace component from `libs/shared/user-interface/mep-spinner`.
- Directive supports sizes: 'small' (24px), 'medium' (48px), 'large' (96px) - use 'medium' for this feature.
- Directive supports positions: 'centre' or 'top' - use 'centre' for viewport centering.
- Keep the `LoadingService` scoped to the Assistant feature unless broader reuse is needed.

