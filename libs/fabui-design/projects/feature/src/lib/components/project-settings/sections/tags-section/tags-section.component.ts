import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcTextInputComponent,
  ModusWcChipComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { PROJECT_MAX_TAG_LENGTH, PROJECT_MAX_TAGS } from '../../../../constants/project-tag-limits';

@Component({
  selector: 'fabui-tags-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcTextInputComponent,
    ModusWcChipComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './tags-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagsSectionComponent {
  private elementRef = inject(ElementRef);

  readonly MAX_TAGS = PROJECT_MAX_TAGS;
  readonly MAX_TAG_LENGTH = PROJECT_MAX_TAG_LENGTH;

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
  readonly showDropdown = signal(false);
  readonly tagInputFocused = signal(false);

  // Computed filtered tags
  readonly filteredAvailableTags = computed(() => {
    const query = this.newTagInput().toLowerCase().trim();
    if (!query) return [];
    const available = this.availableTags();
    const currentTags = this.projectTags();
    return available.filter((tag) => tag.toLowerCase().includes(query) && !currentTags.includes(tag)).slice(0, 10);
  });

  readonly tagExistsInAvailable = computed(() => {
    const query = this.newTagInput().trim().toLowerCase();
    if (!query) return false;
    const available = this.availableTags();
    return available.some((tag) => tag.toLowerCase() === query);
  });

  readonly tagAlreadyAdded = computed(() => {
    const query = this.newTagInput().trim().toLowerCase();
    if (!query) return false;
    return this.projectTags().some((tag) => tag.toLowerCase() === query);
  });

  readonly tagCount = computed(() => this.projectTags().length);

  readonly isAtMaxTags = computed(() => this.projectTags().length >= PROJECT_MAX_TAGS);

  readonly tagInputPlaceholder = computed(() =>
    this.isAtMaxTags()
      ? 'Maximum tags reached. Remove a tag to add another.'
      : 'Type a tag and press Enter...',
  );

  readonly showCharCounter = computed(
    () => !this.isAtMaxTags() && (this.tagInputFocused() || this.newTagInput().length > 0),
  );

  // Click outside handler
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const autocomplete = this.elementRef.nativeElement.querySelector('.tag-autocomplete');
    if (autocomplete && !autocomplete.contains(target)) {
      this.showDropdown.set(false);
    }
  }

  // Event handlers - Updated for Modus 2.0
  onTagInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.tagInputChange.emit(value);
    if (this.isAtMaxTags()) {
      this.showDropdown.set(false);
      return;
    }
    this.showDropdown.set(value.trim().length > 0);
  }

  onTagInputFocus(): void {
    this.tagInputFocused.set(true);
    this.tagInputFocus.emit();
    if (this.isAtMaxTags()) {
      this.showDropdown.set(false);
      return;
    }
    if (this.newTagInput().trim().length > 0) {
      this.showDropdown.set(true);
    }
  }

  onTagInputBlur(): void {
    this.tagInputFocused.set(false);
    // Delay to allow click events on dropdown items
    setTimeout(() => {
      this.showDropdown.set(false);
    }, 200);
  }

  onTagInputEnter(): void {
    this.tagInputEnter.emit();
  }

  onTagInputEscape(): void {
    this.tagInputEscape.emit();
    this.showDropdown.set(false);
  }

  onTagInputArrowDown(): void {
    this.tagInputArrowDown.emit();
  }

  onTagInputArrowUp(): void {
    this.tagInputArrowUp.emit();
  }

  onTagInputClear(): void {
    this.tagInputClear.emit();
    this.showDropdown.set(false);
  }

  onTagSelect(tag: string): void {
    this.tagSelected.emit(tag);
    this.showDropdown.set(false);
  }

  onTagCreate(): void {
    this.tagCreate.emit();
    this.showDropdown.set(false);
  }

  onTagRemove(tag: string): void {
    this.tagRemoved.emit(tag);
  }

  onChipClose(tag: string): void {
    this.tagRemoved.emit(tag);
  }
}
