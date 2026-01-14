import { Component, input, output, signal, computed, forwardRef, HostListener, HostBinding, ElementRef, ViewChild, effect, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ComponentSize, SelectOption } from '../../interfaces/component-interfaces';

/**
 * Custom Modus Select Component
 * Replicates Modus 2.0 select functionality with dropdown menu and keyboard navigation
 * 
 * Usage:
 * ```html
 * <modus-wc-select 
 *   [options]="myOptions"
 *   [value]="selectedValue"
 *   (valueChange)="onValueChange($event)"
 *   label="Choose option"
 *   placeholder="Select..."
 *   size="md">
 * </modus-wc-select>
 * ```
 */
@Component({
  selector: 'modus-wc-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcSelectComponent),
      multi: true
    }
  ]
})
export class ModusWcSelectComponent implements ControlValueAccessor, AfterViewInit, OnDestroy {
  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef<HTMLDivElement>;
  @ViewChild('selectButton') selectButton!: ElementRef<HTMLButtonElement>;
  
  // Inputs matching Modus 2.0 API
  options = input.required<SelectOption[]>();
  value = input<string>('');
  label = input<string>('');
  placeholder = input<string>('Select...');
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  errorText = input<string>('');
  fullWidth = input<boolean>(false);
  
  // Internal state
  isOpen = signal<boolean>(false);
  selectedValue = signal<string>('');
  searchTerm = signal<string>('');
  highlightedIndex = signal<number>(-1);
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  // Flag to prevent effect from resetting value during user selection
  private isUserSelection = false;
  
  // Output matching Modus 2.0 API
  valueChange = output<CustomEvent>();
  
  // ControlValueAccessor callbacks
  private onChange = (value: string) => {};
  private onTouched = () => {};
  
  // Filtered options based on search
  filteredOptions = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.options();
    return this.options().filter(opt => 
      opt.label.toLowerCase().includes(term) && !opt.disabled
    );
  });
  
  // Selected option display text
  selectedLabel = computed(() => {
    const selected = this.options().find(opt => opt.value === this.selectedValue());
    return selected ? selected.label : '';
  });
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  // Host binding for full-width class
  @HostBinding('class.modus-select-wrapper--full-width')
  get isFullWidth() {
    return this.fullWidth();
  }

  // Computed classes for wrapper
  wrapperClasses = computed(() => {
    const classes: string[] = ['modus-select-wrapper'];
    if (this.fullWidth()) {
      classes.push('modus-select-wrapper--full-width');
    }
    return classes.join(' ');
  });

  // Unique IDs for ARIA
  private dropdownId = `modus-select-dropdown-${Math.random().toString(36).substr(2, 9)}`;
  private errorId = `modus-select-error-${Math.random().toString(36).substr(2, 9)}`;

  // Computed ARIA attributes
  ariaControls = computed(() => this.isOpen() ? this.dropdownId : null);
  ariaActiveDescendant = computed(() => {
    const index = this.highlightedIndex();
    if (this.isOpen() && index >= 0 && index < this.filteredOptions().length) {
      return `${this.dropdownId}-option-${index}`;
    }
    return null;
  });
  ariaDescribedBy = computed(() => {
    const ids: string[] = [];
    if (this.errorText()) {
      ids.push(this.errorId);
    }
    return ids.length > 0 ? ids.join(' ') : null;
  });

  // Computed classes
  selectClasses = computed(() => {
    const classes: string[] = ['modus-select-button'];
    classes.push(`modus-select-button--${this.size()}`);
    
    if (this.isDisabled()) {
      classes.push('modus-select-button--disabled');
    }
    
    if (this.errorText()) {
      classes.push('modus-select-button--error');
    }
    
    if (this.isOpen()) {
      classes.push('modus-select-button--open');
    }
    
    return classes.join(' ');
  });
  
  constructor(private elementRef: ElementRef) {
    // Sync value input to internal state
    effect(() => {
      // Skip if user just selected an option (let parent update first)
      if (this.isUserSelection) {
        this.isUserSelection = false;
        return;
      }
      
      const inputValue = this.value();
      const currentValue = this.selectedValue();
      // Only update if different to avoid resetting user selection
      if (inputValue !== undefined && inputValue !== null && inputValue !== currentValue) {
        this.selectedValue.set(inputValue || '');
      }
    });
    
    // Position dropdown when it opens
    effect(() => {
      if (this.isOpen()) {
        // Use requestAnimationFrame + setTimeout to ensure dropdown is rendered
        // This ensures Angular has finished rendering the conditional @if block
        requestAnimationFrame(() => {
          setTimeout(() => {
            // Double-check dropdown exists
            if (this.dropdownMenu?.nativeElement && this.selectButton?.nativeElement) {
              this.positionDropdown();
              // Also reposition on window resize/scroll when dropdown is open
              this.setupRepositionListeners();
            } else {
              // Fallback: try again after another delay if element not found
              setTimeout(() => {
                if (this.isOpen() && this.dropdownMenu?.nativeElement && this.selectButton?.nativeElement) {
                  this.positionDropdown();
                  this.setupRepositionListeners();
                }
              }, 10);
            }
          }, 0);
        });
      } else {
        this.removeRepositionListeners();
      }
    });
  }
  
  private resizeListener?: () => void;
  private scrollListener?: () => void;
  
  private setupRepositionListeners(): void {
    // Remove existing listeners first
    this.removeRepositionListeners();
    
    // Reposition on window resize
    this.resizeListener = () => {
      if (this.isOpen()) {
        this.positionDropdown();
      }
    };
    
    // Reposition on scroll (only if using fixed positioning)
    this.scrollListener = () => {
      if (this.isOpen() && this.dropdownMenu?.nativeElement) {
        const dropdown = this.dropdownMenu.nativeElement;
        if (dropdown.style.position === 'fixed') {
          this.positionDropdown();
        }
      }
    };
    
    window.addEventListener('resize', this.resizeListener);
    window.addEventListener('scroll', this.scrollListener, true); // Use capture phase to catch all scrolls
  }
  
  private removeRepositionListeners(): void {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = undefined;
    }
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener, true);
      this.scrollListener = undefined;
    }
  }
  
  ngOnDestroy(): void {
    this.removeRepositionListeners();
  }
  
  ngAfterViewInit(): void {
    // No initialization needed - positioning handled by effects
  }
  
  // Toggle dropdown
  toggleDropdown(): void {
    if (this.isDisabled()) return;
    this.isOpen.update(open => !open);
    if (this.isOpen()) {
      this.highlightedIndex.set(-1);
      this.searchTerm.set('');
      // Position dropdown will be handled by effect when dropdown is rendered
    } else {
      this.onTouched();
    }
  }
  
  // Position dropdown to escape overflow containers
  private positionDropdown(): void {
    if (!this.dropdownMenu?.nativeElement || !this.selectButton?.nativeElement) {
      return;
    }
    
    const button = this.selectButton.nativeElement;
    const dropdown = this.dropdownMenu.nativeElement;
    const buttonRect = button.getBoundingClientRect();
    
    // Check if any parent has overflow hidden/auto/scroll
    // Start from host element to catch all containers (more reliable)
    let parent: HTMLElement | null = this.elementRef.nativeElement.parentElement;
    let hasOverflowContainer = false;
    const overflowParents: Array<{tag: string, class: string, id: string}> = [];
    
    // Check host element's parent chain first (most reliable)
    while (parent && parent !== document.body) {
      const style = window.getComputedStyle(parent);
      const overflow = style.overflow + style.overflowY + style.overflowX;
      if (overflow.includes('hidden') || overflow.includes('auto') || overflow.includes('scroll')) {
        hasOverflowContainer = true;
        overflowParents.push({
          tag: parent.tagName,
          class: parent.className || '',
          id: parent.id || ''
        });
      }
      parent = parent.parentElement;
    }
    
    // Also check button's parent chain as fallback
    if (!hasOverflowContainer) {
      parent = button.parentElement;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        const overflow = style.overflow + style.overflowY + style.overflowX;
        if (overflow.includes('hidden') || overflow.includes('auto') || overflow.includes('scroll')) {
          hasOverflowContainer = true;
          overflowParents.push({
            tag: parent.tagName,
            class: parent.className || '',
            id: parent.id || ''
          });
          break;
        }
        parent = parent.parentElement;
      }
    }
    
    if (hasOverflowContainer) {
      // Use fixed positioning to escape overflow containers
      dropdown.style.position = 'fixed';
      dropdown.style.top = `${buttonRect.bottom + 4}px`;
      dropdown.style.left = `${buttonRect.left}px`;
      dropdown.style.width = `${buttonRect.width}px`;
      dropdown.style.right = 'auto';
      dropdown.style.zIndex = '10000';
      
      // Ensure dropdown doesn't go off-screen
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const dropdownRight = buttonRect.left + buttonRect.width;
      const estimatedDropdownHeight = Math.min(300, this.filteredOptions().length * 40 + 16); // Estimate height
      const dropdownBottom = buttonRect.bottom + 4 + estimatedDropdownHeight;
      
      // Adjust if dropdown would go off right edge
      if (dropdownRight > viewportWidth) {
        dropdown.style.left = `${Math.max(0, viewportWidth - buttonRect.width)}px`;
      }
      
      // Adjust if dropdown would go off bottom edge (flip upward)
      if (dropdownBottom > viewportHeight && buttonRect.top > estimatedDropdownHeight) {
        dropdown.style.top = `${buttonRect.top - estimatedDropdownHeight - 4}px`;
      }
    } else {
      // Use absolute positioning (default) - reset any fixed positioning
      dropdown.style.position = '';
      dropdown.style.top = '';
      dropdown.style.left = '';
      dropdown.style.width = '';
      dropdown.style.right = '';
      dropdown.style.zIndex = '';
    }
  }
  
  // Select option
  selectOption(option: SelectOption): void {
    if (option.disabled) return;
    
    const newValue = option.value;
    this.isUserSelection = true; // Set flag to prevent effect from resetting
    this.selectedValue.set(newValue);
    this.isOpen.set(false);
    this.onChange(newValue);
    this.onTouched();
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value: newValue }
    });
    
    this.valueChange.emit(customEvent);
  }
  
  // Handle keyboard navigation
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    
    if (!this.isOpen()) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.toggleDropdown();
      }
      return;
    }
    
    const filtered = this.filteredOptions();
    
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.highlightedIndex.update(idx => 
          idx < filtered.length - 1 ? idx + 1 : idx
        );
        break;
        
      case 'ArrowUp':
        event.preventDefault();
        this.highlightedIndex.update(idx => idx > 0 ? idx - 1 : -1);
        break;
        
      case 'Enter':
        event.preventDefault();
        if (this.highlightedIndex() >= 0 && filtered[this.highlightedIndex()]) {
          this.selectOption(filtered[this.highlightedIndex()]);
        }
        break;
        
      case 'Escape':
        event.preventDefault();
        this.isOpen.set(false);
        this.onTouched();
        break;
        
      case 'Tab':
        this.isOpen.set(false);
        this.onTouched();
        break;
    }
  }
  
  // Click outside to close
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }
  
  // ControlValueAccessor implementation
  writeValue(value: string): void {
    this.selectedValue.set(value || '');
  }
  
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  
  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }
  
  // Check if option is selected
  isSelected(option: SelectOption): boolean {
    return option.value === this.selectedValue();
  }
  
  // Check if option is highlighted
  isHighlighted(index: number): boolean {
    return index === this.highlightedIndex();
  }

  // Get option ID for ARIA
  getOptionId(index: number): string {
    return `${this.dropdownId}-option-${index}`;
  }
}
