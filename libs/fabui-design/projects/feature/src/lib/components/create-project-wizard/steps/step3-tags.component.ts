import { ChangeDetectionStrategy, Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { PROJECT_MAX_TAG_LENGTH, PROJECT_MAX_TAGS } from '../../../constants/project-tag-limits';

export interface TagsFormData {
  tags: string[];
}

@Component({
  selector: 'fabui-wizard-step3-tags',
  standalone: true,
  imports: [CommonModule, ModusWcTextInputComponent, ModusWcIconComponent, ModusWcChipComponent],
  templateUrl: './step3-tags.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step3TagsComponent implements OnInit {
  readonly MAX_TAGS = PROJECT_MAX_TAGS;
  readonly MAX_TAG_LENGTH = PROJECT_MAX_TAG_LENGTH;

  // Inputs
  readonly initialTags = input<string[]>([]);
  readonly availableTags = input<string[]>([]);

  // Outputs
  readonly valueChange = output<TagsFormData>();

  // Local state
  readonly currentTagInput = signal<string>('');
  readonly showTagDropdown = signal(false);
  readonly projectTags = signal<string[]>([]);
  readonly tagInputFocused = signal(false);

  constructor() {
    // Initialize tags from input when it changes
    effect(() => {
      const tags = this.initialTags();
      if (tags.length > 0 && this.projectTags().length === 0) {
        this.projectTags.set(tags);
      }
    });
  }

  ngOnInit(): void {
    // Initialize with tags if provided
    const tags = this.initialTags();
    if (tags.length > 0) {
      this.projectTags.set(tags);
    }
  }

  // Computed
  readonly filteredTagSuggestions = computed(() => {
    const input = this.currentTagInput().toLowerCase().trim();
    if (!input) {
      return [];
    }
    return this.availableTags()
      .filter((tag) => tag.toLowerCase().includes(input) && !this.projectTags().includes(tag))
      .slice(0, 10);
  });

  // Check if tag exists in available tags
  readonly tagExistsInAvailable = computed(() => {
    const query = this.currentTagInput().trim().toLowerCase();
    if (!query) return false;
    return this.availableTags().some((tag) => tag.toLowerCase() === query);
  });

  // Check if tag is already added to project
  readonly tagAlreadyAdded = computed(() => {
    const query = this.currentTagInput().trim().toLowerCase();
    if (!query) return false;
    return this.projectTags().some((tag) => tag.toLowerCase() === query);
  });

  readonly tagCount = computed(() => this.projectTags().length);

  readonly isAtMaxTags = computed(() => this.projectTags().length >= PROJECT_MAX_TAGS);

  readonly tagInputPlaceholder = computed(() =>
    this.isAtMaxTags()
      ? 'Maximum tags reached. Remove a tag to add another.'
      : 'Type a tag and press Enter',
  );

  /** Show character counter when under the tag limit and the field is focused or has text. */
  readonly showCharCounter = computed(
    () => !this.isAtMaxTags() && (this.tagInputFocused() || this.currentTagInput().length > 0),
  );

  // Methods
  onTagInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.currentTagInput.set(value);
    if (this.isAtMaxTags()) {
      this.showTagDropdown.set(false);
      return;
    }
    this.showTagDropdown.set(value.trim().length > 0);
  }

  onTagInputFocus(): void {
    this.tagInputFocused.set(true);
    if (this.isAtMaxTags()) {
      this.showTagDropdown.set(false);
      return;
    }
    if (this.currentTagInput().trim().length > 0) {
      this.showTagDropdown.set(true);
    }
  }

  onTagInputEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.addTag();
  }

  onTagInputBlur(): void {
    this.tagInputFocused.set(false);
    setTimeout(() => {
      this.showTagDropdown.set(false);
    }, 200);
  }

  addTag(): void {
    if (this.isAtMaxTags()) {
      return;
    }
    const tagInput = this.currentTagInput().trim();
    if (tagInput && !this.projectTags().includes(tagInput)) {
      const newTags = [...this.projectTags(), tagInput];
      this.projectTags.set(newTags);
      this.currentTagInput.set('');
      this.showTagDropdown.set(false);
      this.emitValueChange();
    }
  }

  removeTag(tag: string): void {
    const newTags = this.projectTags().filter((t) => t !== tag);
    this.projectTags.set(newTags);
    this.emitValueChange();
  }

  selectTagSuggestion(tag: string): void {
    if (this.isAtMaxTags()) {
      return;
    }
    if (!this.projectTags().includes(tag)) {
      const newTags = [...this.projectTags(), tag];
      this.projectTags.set(newTags);
      this.currentTagInput.set('');
      this.showTagDropdown.set(false);
      this.emitValueChange();
    }
  }

  private emitValueChange(): void {
    this.valueChange.emit({ tags: this.projectTags() });
  }
}
