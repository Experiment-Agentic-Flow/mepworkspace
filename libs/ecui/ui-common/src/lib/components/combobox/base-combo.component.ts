import { Component, Input, AfterContentChecked, HostListener } from "@angular/core"

// Base class for combo box like components
@Component({
  template: '',
  host: {
    // Needed for positioning
    '(document:wheel)': 'onWheel($event)'
  },
  standalone: false
})
export class BaseComboComponent<TItem> implements AfterContentChecked {
  @Input() id: string;
  @Input() icon: string;
  @Input() iconIsMaterial: boolean;
  @Input() rightIcon: string = "arrow_drop_down";
  @Input() rightIconIsMaterial: boolean = true;
  @Input() placeHolder: string;
  @Input() disabled: boolean;
  @Input() fontSize: '14px';

  // TODO: title for long value like location, but be careful for those like no architects
  private _title = '';
  // For dropdown
  visible = false;
  protected hoverRow = '';
  // Shortcuts to divs
  protected divBar: HTMLElement;
  protected divDropDown: HTMLElement;
  private readonly maxScrollHeight = 5;
  public keyIndex = -1;

  @Input() set title(value: string) {
    this._title = value;
  }
  get title() {
    return this._title;
  }

  // TItem stuffs
  // Derived classes override these; itemsSource follows Wijmo's convention
  protected get itemsSource(): Array<TItem> {
    return [];
  }
  protected itemToString(item: TItem) {
    return '';
  }

  ngAfterContentChecked() {
    // For those hidden beneath a tab
    if (this.divBar && this.divDropDown.offsetTop === 0) this.positionDropDown();
  }

  // Mouse hovers dropdown
  // It solves a tricky problem: Clicking a suggestion resulted from typing doesn't select the suggestion.
  // When a user types, the input has focus, and clicking a suggestion div looses input's focus, hence it fires focusout event.
  // Receiving this event cleared suggestions, and hence removing the suggestion before clicking it. This flag indicates clearing should be skipped.

  // Mouse hovers dropdown rows
  onRowEnter(item: TItem) {
    this.hoverRow = this.itemToString(item);
  }

  onRowLeave(item: TItem) {
    this.hoverRow = '';
  }

  onWheel(event: WheelEvent) {
    this.positionDropDown();
  }

  protected positionDropDown() {
    if (this.divDropDown) {
      this.divDropDown.style.width = this.divBar.offsetWidth + 'px';
      // TODO: Pop above input in future
      this.divDropDown.style.top = this.divBar.offsetTop + this.divBar.offsetHeight + 'px';
    }
  }
}

export class ComboHelper {
    static scrollIfNeeded(element, container) {
        if (element.offsetTop < container.scrollTop) {
            container.scrollTop = element.offsetTop;
        } else {
            const offsetBottom = element.offsetTop + element.offsetHeight;
            const scrollBottom = container.scrollTop + container.offsetHeight;
            if (offsetBottom > scrollBottom) {
                container.scrollTop = offsetBottom - container.offsetHeight;
            }
        }
    }
}
