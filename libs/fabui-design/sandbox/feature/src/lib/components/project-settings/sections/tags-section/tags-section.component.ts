import { Component, computed, HostListener, ElementRef, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-tags-section',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent],
  templateUrl: './tags-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
})
export class TagsSectionComponent {
  private elementRef = inject(ElementRef);

  // Inputs from parent
  readonly projectTags = input.required<string[]>();
  readonly availableTags = input.required<string[]>();
  readonly showTagSuggestions = input<boolean>(false);

  // Outputs to parent
  readonly tagAdded = output<string>();
  readonly tagRemoved = output<string>();
  readonly tagInputChange = output<string>();
  readonly tagInputFocus = output<void>();
  readonly tagInputEnter = output<void>();
  readonly tagInputEscape = output<void>();
  readonly tagInputArrowDown = output<void>();
  readonly tagInputArrowUp = output<void>();
  readonly tagInputClear = output<void>();
  readonly tagSelected = output<string>();
  readonly tagCreate = output<void>();
  readonly tagHighlightIndex = output<number>();

  // Local state
  readonly highlightedSuggestionIndex = input<number>(0);
  readonly newTagInput = input<string>('');

  // Computed filtered tags
  readonly filteredAvailableTags = computed(() => {
    const query = this.newTagInput().toLowerCase().trim();
    if (!query) return [];
    const available = this.availableTags();
    const currentTags = this.projectTags();
    return available.filter(
      (tag) =>
        tag.toLowerCase().includes(query) && !currentTags.includes(tag)
    );
  });

  readonly tagExistsInAvailable = computed(() => {
    const query = this.newTagInput().trim().toLowerCase();
    if (!query) return false;
    const available = this.availableTags();
    return available.some((tag) => tag.toLowerCase() === query);
  });

  // Click outside handler
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const autocomplete = this.elementRef.nativeElement.querySelector('.tag-autocomplete');
    if (autocomplete && !autocomplete.contains(target)) {
      // Emit to parent to close suggestions
    }
  }

  // Event handlers
  onTagInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.tagInputChange.emit(input.value || '');
  }

  onTagInputFocus(): void {
    this.tagInputFocus.emit();
  }

  onTagInputEnter(): void {
    this.tagInputEnter.emit();
  }

  onTagInputEscape(): void {
    this.tagInputEscape.emit();
  }

  onTagInputArrowDown(): void {
    this.tagInputArrowDown.emit();
  }

  onTagInputArrowUp(): void {
    this.tagInputArrowUp.emit();
  }

  onTagInputClear(): void {
    this.tagInputClear.emit();
  }

  onTagSelect(tag: string): void {
    this.tagSelected.emit(tag);
  }

  onTagCreate(): void {
    this.tagCreate.emit();
  }

  onTagRemove(tag: string): void {
    this.tagRemoved.emit(tag);
  }
}
