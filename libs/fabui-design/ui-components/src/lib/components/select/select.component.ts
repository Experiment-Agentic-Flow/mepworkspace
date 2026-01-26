import { Component, input, output, signal, computed, forwardRef, HostListener, HostBinding, ElementRef, ViewChild, effect, AfterViewInit, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ComponentSize, SelectOption } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-select') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Select Component
 * Replicates Modus 2.0 select functionality with dropdown menu and keyboard navigation
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough.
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
  imports: [CommonModule, ModusWcIconComponent],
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
export class ModusWcSelectComponent implements ControlValueAccessor, OnInit, AfterViewInit, OnDestroy {
  private hostElementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Event handler for Modus 2.0 inputChange event
  private inputChangeHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    const newValue = (event.target as HTMLSelectElement).value;
    this.selectedValue.set(newValue);
    this.onChange(newValue);
    this.valueChange.emit(customEvent);
  };
  
  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef<HTMLDivElement>;
  @ViewChild('selectButton') selectButton!: ElementRef<HTMLButtonElement>;
  
  // Inputs matching Modus 2.0 API
  options = input.required<SelectOption[]>();
  value = input<string>('');
  label = input<string>('');
  placeholder = input<string>('Select...');
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.hostElementRef.nativeElement;
      el.options = this.options();
      el.value = this.selectedValue() || this.value();
      el.label = this.label();
      el.placeholder = this.placeholder();
      el.size = this.size();
      el.disabled = this.disabled() || this.internalDisabled();
      el.required = this.required();
      
      // Forward errorText as feedback object for Modus 2.0
      const errorText = this.errorText();
      if (errorText) {
        el.feedback = { level: 'error', message: errorText };
      } else {
        el.feedback = undefined;
      }
    }
  });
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
  
  ngOnInit(): void {
    // In Modus 2.0 mode, listen for inputChange event from web component
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.addEventListener('inputChange', this.inputChangeHandler);
    }
  }
  
  ngOnDestroy(): void {
    this.removeRepositionListeners();
    
    // Clean up Modus 2.0 event listener
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.removeEventListener('inputChange', this.inputChangeHandler);
    }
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
    
    // Check if any parent has overflow hidden/auto/scroll or a transform
    // (CSS transforms create a new containing block for fixed positioning)
    let parent: HTMLElement | null = this.elementRef.nativeElement.parentElement;
    let hasOverflowContainer = false;
    let transformedAncestor: HTMLElement | null = null;
    
    // Check host element's parent chain
    while (parent && parent !== document.body) {
      const style = window.getComputedStyle(parent);
      const overflow = style.overflow + style.overflowY + style.overflowX;
      const transform = style.transform;
      
      if (overflow.includes('hidden') || overflow.includes('auto') || overflow.includes('scroll')) {
        hasOverflowContainer = true;
      }
      
      // Check for transform (including translateX(0), translateY(0), etc.)
      // CSS transforms create a new containing block for position: fixed
      if (transform && transform !== 'none' && !transformedAncestor) {
        transformedAncestor = parent;
      }
      
      parent = parent.parentElement;
    }
    
    if (hasOverflowContainer || transformedAncestor) {
      // Use fixed positioning to escape overflow containers
      dropdown.style.position = 'fixed';
      dropdown.style.zIndex = '10001'; // Higher than side panel (z-index: 5-99)
      
      // If there's a transformed ancestor, position: fixed is relative to it
      // So we need to calculate position relative to that ancestor
      let top = buttonRect.bottom + 4;
      let left = buttonRect.left;
      
      if (transformedAncestor) {
        // When inside a transformed element, fixed positioning is relative to that element
        // We need to calculate the position relative to the transformed ancestor
        const ancestorRect = transformedAncestor.getBoundingClientRect();
        
        // Calculate the offset from the transformed ancestor
        top = buttonRect.bottom - ancestorRect.top + 4;
        left = buttonRect.left - ancestorRect.left;
      }
      
      dropdown.style.top = `${top}px`;
      dropdown.style.left = `${left}px`;
      
      // Use min-width to ensure dropdown is at least as wide as button, but can expand
      dropdown.style.width = `${Math.max(buttonRect.width, 200)}px`; // Minimum 200px width
      dropdown.style.minWidth = `${buttonRect.width}px`; // At least button width
      dropdown.style.maxWidth = '400px'; // Maximum width to prevent excessive expansion
      dropdown.style.right = 'auto';
      
      // Ensure dropdown doesn't go off-screen (use viewport coords for this check)
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const estimatedDropdownHeight = Math.min(300, this.filteredOptions().length * 40 + 16);
      const dropdownBottom = buttonRect.bottom + 4 + estimatedDropdownHeight;
      const dropdownWidth = Math.max(buttonRect.width, 200);
      const dropdownRight = buttonRect.left + dropdownWidth;
      
      // Adjust if dropdown would go off right edge
      if (dropdownRight > viewportWidth - 16) {
        if (transformedAncestor) {
          const ancestorRect = transformedAncestor.getBoundingClientRect();
          dropdown.style.left = `${Math.max(16, viewportWidth - dropdownWidth - 16) - ancestorRect.left}px`;
        } else {
          dropdown.style.left = `${Math.max(16, viewportWidth - dropdownWidth - 16)}px`;
        }
      }
      
      // Adjust if dropdown would go off bottom edge (flip upward)
      if (dropdownBottom > viewportHeight && buttonRect.top > estimatedDropdownHeight) {
        if (transformedAncestor) {
          const ancestorRect = transformedAncestor.getBoundingClientRect();
          dropdown.style.top = `${buttonRect.top - ancestorRect.top - estimatedDropdownHeight - 4}px`;
        } else {
          dropdown.style.top = `${buttonRect.top - estimatedDropdownHeight - 4}px`;
        }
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
