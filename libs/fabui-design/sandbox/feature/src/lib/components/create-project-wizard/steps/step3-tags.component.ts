import { ChangeDetectionStrategy, Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';

export interface TagsFormData {
  tags: string[];
}

@Component({
  selector: 'fabui-wizard-step3-tags',
  standalone: true,
  imports: [CommonModule, ModusWcTextInputComponent],
  templateUrl: './step3-tags.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step3TagsComponent implements OnInit {
  // Inputs
  readonly initialTags = input<string[]>([]);
  readonly availableTags = input<string[]>([]);

  // Outputs
  readonly valueChange = output<TagsFormData>();

  // Local state
  readonly currentTagInput = signal<string>('');
  readonly showTagDropdown = signal(false);
  readonly projectTags = signal<string[]>([]);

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
    return this.availableTags().filter(tag =>
      tag.toLowerCase().includes(input) && !this.projectTags().includes(tag)
    ).slice(0, 10);
  });

  // Methods
  onTagInputChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.currentTagInput.set(value);
    this.showTagDropdown.set(value.trim().length > 0 && this.filteredTagSuggestions().length > 0);
  }

  onTagInputEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.addTag();
  }

  onTagInputBlur(): void {
    setTimeout(() => {
      this.showTagDropdown.set(false);
    }, 200);
  }

  addTag(): void {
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
    const newTags = this.projectTags().filter(t => t !== tag);
    this.projectTags.set(newTags);
    this.emitValueChange();
  }

  selectTagSuggestion(tag: string): void {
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
