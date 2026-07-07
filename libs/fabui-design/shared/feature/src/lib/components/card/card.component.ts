import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  HostListener,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ICard } from '@hcworkspace/fabui-design/shared/data-access';
import { formatDateShortMonth, getTextColor } from '@hcworkspace/fabui-design/shared/util';
import {
  ModusWcBadgeComponent,
  ModusWcProgressComponent,
  ModusWcButtonComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { DxDataGridModule } from 'devextreme-angular';

/**
 * Card component to display content in a card layout
 */

export interface ProjectSummary {
  modelsCount: number;
  workPackagesCount: number;
  teamMembersCount: number;
}

@Component({
  selector: 'fabui-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  imports: [
    CommonModule,
    ModusWcBadgeComponent,
    ModusWcProgressComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    DxDataGridModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent implements AfterViewInit, OnDestroy {
  cards = input<ICard[]>([]);
  viewMode = input<string>('');
  showEnhancedCards = input<boolean>(false);
  tableTitle = input<string>('');
  projectSummaries = input<Record<string, ProjectSummary>>({});
  showSettingsAction = input<boolean>(true);
  showQuickViewAction = input<boolean>(true);

  cardClicked = output<ICard>();
  imageLoaded = output<Event>();
  imageError = output<Event>();
  settingsClicked = output<ICard>();
  quickViewClicked = output<ICard>();

  // Track which card's dropdown is open
  openDropdownCardId = signal<string | null>(null);

  @ViewChild('dropdownContainer', { static: false }) dropdownContainer?: ElementRef<HTMLDivElement>;

  private hoverTimeout?: ReturnType<typeof setTimeout>;

  // Format date using browser's locale settings
  formatDate(date: string | Date | null | undefined): string {
    return formatDateShortMonth(date);
  }

  // Map status text to Modus badge color
  getStatusBadgeColor(statusText: string | undefined): string {
    if (!statusText) return 'tertiary';
    const status = statusText.toLowerCase();
    if (status.includes('complete') || status.includes('delivered')) return 'success';
    if (status.includes('released')) return 'primary';
    if (status.includes('ready for fab') || status.includes('ready')) return 'tertiary';
    if (status.includes('active') || status.includes('progress')) return 'warning';
    if (status.includes('hold') || status.includes('pending')) return 'warning';
    if (status.includes('cancel') || status.includes('error')) return 'danger';
    if (status.includes('planning') || status.includes('draft')) return 'secondary';
    return 'tertiary';
  }

  getProgressColor(statusText: string | undefined): 'primary' | 'success' | 'warning' | 'danger' | 'secondary' {
    if (!statusText) return 'secondary';
    const status = statusText.toLowerCase();
    if (status.includes('planning') || status.includes('draft')) return 'primary';
    if (status.includes('hold') || status.includes('pending')) return 'warning';
    if (status.includes('cancel') || status.includes('error')) return 'danger';
    return 'success';
  }

  // Map priority text to Modus badge color
  getPriorityBadgeColor(priorityText: string | undefined): string {
    if (!priorityText) return 'tertiary';
    const priority = priorityText.toLowerCase();
    if (priority.includes('high') || priority.includes('urgent') || priority.includes('critical')) return 'danger';
    if (priority.includes('medium') || priority.includes('normal')) return 'warning';
    if (priority.includes('low')) return 'tertiary';
    return 'secondary';
  }

  // Close dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.openDropdownCardId()) {
      const target = event.target as HTMLElement;

      // Check if click is on the quick view button for the open dropdown
      const quickViewBtn = target.closest('.card-quick-view-btn');
      if (quickViewBtn) {
        const cardElement = quickViewBtn.closest(`[data-project-id="${this.openDropdownCardId()}"]`);
        if (cardElement) {
          // Clicking the same button - don't close, let toggle handle it
          return;
        }
      }

      // Check if click is inside the dropdown
      if (this.dropdownContainer?.nativeElement.contains(target)) {
        return;
      }

      // Click outside - close dropdown
      this.closeDropdown();
    }
  }

  private scrollHandler?: () => void;

  ngAfterViewInit(): void {
    // Position dropdowns after view init
  }

  ngOnDestroy(): void {
    this.closeDropdown();
    this.removeScrollListener();
    this.clearHoverTimeout();
  }

  private clearHoverTimeout(): void {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = undefined;
    }
  }

  onQuickViewMouseEnter(card: ICard): void {
    this.clearHoverTimeout();
  }

  onQuickViewMouseLeave(card: ICard): void {
    // Close dropdown after a short delay when mouse leaves button
    this.clearHoverTimeout();
    if (this.openDropdownCardId() === card.id) {
      this.hoverTimeout = setTimeout(() => {
        // Check if mouse is still not over button or dropdown
        const cardElement = document.querySelector(`[data-project-id="${card.id}"]`) as HTMLElement;
        const dropdown = this.dropdownContainer?.nativeElement.querySelector(
          `[data-dropdown-for="${card.id}"]`
        ) as HTMLElement;
        if (cardElement && dropdown) {
          const quickViewBtn = cardElement.querySelector('.card-quick-view-btn') as HTMLElement;
          const btnRect = quickViewBtn?.getBoundingClientRect();
          const dropdownRect = dropdown.getBoundingClientRect();

          // Get current mouse position (if available from last mouse move)
          // If we can't determine mouse position, close the dropdown
          this.closeDropdown();
        }
      }, 200); // 200ms delay to allow moving to dropdown
    }
  }

  onDropdownMouseEnter(cardId: string): void {
    this.clearHoverTimeout();
  }

  onDropdownMouseLeave(cardId: string): void {
    // Close dropdown after a short delay when mouse leaves dropdown
    this.clearHoverTimeout();
    if (this.openDropdownCardId() === cardId) {
      this.hoverTimeout = setTimeout(() => {
        this.closeDropdown();
      }, 200); // 200ms delay to allow moving back to button
    }
  }

  private addScrollListener(): void {
    this.removeScrollListener();
    this.scrollHandler = () => {
      const cardId = this.openDropdownCardId();
      if (cardId) {
        this.positionDropdown(cardId);
      }
    };
    // Listen to scroll events on the page-container (the actual scroll container)
    // NOT .scrollable-content (which expands to fit), NOT window
    const pageContainer = document.querySelector('.page-container');
    if (pageContainer) {
      pageContainer.addEventListener('scroll', this.scrollHandler, { passive: true });
    }
    // Also listen to window resize
    window.addEventListener('resize', this.scrollHandler, { passive: true });
  }

  private removeScrollListener(): void {
    if (this.scrollHandler) {
      const pageContainer = document.querySelector('.page-container');
      if (pageContainer) {
        pageContainer.removeEventListener('scroll', this.scrollHandler);
      }
      window.removeEventListener('resize', this.scrollHandler);
      this.scrollHandler = undefined;
    }
  }

  onCardClick(card: ICard): void {
    this.closeDropdown();
    this.cardClicked.emit(card);
  }

  onImageLoad(event: Event): void {
    this.imageLoaded.emit(event);
  }

  onImageError(event: Event): void {
    this.imageError.emit(event);
  }

  onSettingsClick(event: Event, card: ICard): void {
    if (!this.showSettingsAction()) return;
    event.stopPropagation(); // Prevent card click from firing
    this.closeDropdown();
    this.settingsClicked.emit(card);
  }

  onQuickViewClick(event: Event, card: ICard): void {
    if (!this.showQuickViewAction()) return;
    event.stopPropagation(); // Prevent card click from firing

    // Toggle dropdown for this card
    if (this.openDropdownCardId() === card.id) {
      // Same card - close dropdown
      this.closeDropdown();
    } else {
      // Different card or no dropdown open - open dropdown for this card
      this.openDropdown(card.id);
    }
  }

  openDropdown(cardId: string): void {
    this.openDropdownCardId.set(cardId);
    // Position dropdown after opening
    setTimeout(() => {
      this.positionDropdown(cardId);
      this.addScrollListener();
    }, 0);
  }

  closeDropdown(): void {
    this.openDropdownCardId.set(null);
    this.removeScrollListener();
  }

  positionDropdown(cardId: string): void {
    if (!this.dropdownContainer) return;

    const cardElement = document.querySelector(`[data-project-id="${cardId}"]`) as HTMLElement;
    if (!cardElement) return;

    const quickViewBtn = cardElement.querySelector('.card-quick-view-btn') as HTMLElement;
    if (!quickViewBtn) return;

    const dropdown = this.dropdownContainer.nativeElement.querySelector(
      `[data-dropdown-for="${cardId}"]`
    ) as HTMLElement;
    if (!dropdown) return;

    // Keep dropdown in container but position it fixed relative to button
    // This allows it to overflow card boundaries
    if (dropdown.parentElement !== this.dropdownContainer.nativeElement) {
      this.dropdownContainer.nativeElement.appendChild(dropdown);
    }

    // Find the scrollable-content container
    const scrollableContent = cardElement.closest('.scrollable-content') as HTMLElement;

    // Get button position
    const btnRect = quickViewBtn.getBoundingClientRect();

    // Reset positioning to calculate properly
    dropdown.style.position = 'fixed';
    dropdown.style.top = 'auto';
    dropdown.style.left = 'auto';
    dropdown.style.right = 'auto';
    dropdown.style.bottom = 'auto';

    // Force a reflow to get accurate dimensions
    dropdown.style.visibility = 'hidden';
    dropdown.style.display = 'block';

    const dropdownRect = dropdown.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Get scrollable container boundaries if it exists
    let containerTop = 0;
    let containerBottom = viewportHeight;
    let containerLeft = 0;
    let containerRight = viewportWidth;

    if (scrollableContent) {
      const containerRect = scrollableContent.getBoundingClientRect();
      containerTop = containerRect.top;
      containerBottom = containerRect.bottom;
      containerLeft = containerRect.left;
      containerRight = containerRect.right;
    }

    // Calculate initial position (below button, left-aligned)
    let top = btnRect.bottom + 4;
    let left = btnRect.left;

    // Check if dropdown would overflow container bottom
    if (top + dropdownRect.height > containerBottom) {
      // Try positioning above button
      const topAbove = btnRect.top - dropdownRect.height - 4;
      if (topAbove >= containerTop) {
        top = topAbove;
      } else {
        // If it doesn't fit above either, position at container bottom
        top = containerBottom - dropdownRect.height - 8;
        // Ensure it doesn't go above container top
        if (top < containerTop) {
          top = containerTop + 8;
        }
      }
    }

    // Check if dropdown would overflow container top
    if (top < containerTop) {
      top = containerTop + 8;
    }

    // Check right edge - ensure dropdown doesn't go beyond viewport or container
    const maxRight = Math.min(viewportWidth, containerRight);
    if (left + dropdownRect.width > maxRight) {
      // Position to the left of button instead
      left = btnRect.right - dropdownRect.width;
      // If that's still too far right, align to container right edge
      if (left + dropdownRect.width > maxRight) {
        left = maxRight - dropdownRect.width - 8;
      }
      // Ensure it doesn't go off left edge
      const minLeft = Math.max(8, containerLeft + 8);
      if (left < minLeft) {
        left = minLeft;
      }
    }

    // Check left edge (container)
    if (left < containerLeft) {
      left = containerLeft + 8;
    }

    // Apply positioning
    dropdown.style.top = `${top}px`;
    dropdown.style.left = `${left}px`;
    dropdown.style.zIndex = '10050';
    dropdown.style.visibility = 'visible';
  }

  getTextColor = getTextColor;

  getProjectSummary(cardId: string): ProjectSummary {
    const summary = this.projectSummaries()[cardId];
    if (summary) {
      return summary;
    }
    // Default values (matching the hardcoded values in toolbar panel)
    return {
      modelsCount: 12,
      workPackagesCount: 24,
      teamMembersCount: 1,
    };
  }
}
