import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DeviceWidth } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-switcher',
  templateUrl: './switcher.component.html',
  styleUrl: './switcher.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SwitcherComponent implements OnInit, OnDestroy {
  @Output() changed: EventEmitter<string> = new EventEmitter<string>();
  @Input() checkForScreenSize = true;
  @Input() firstBtn: string;
  @Input() secondBtn: string;
  @Input() activeBtn: string;
  @Input() firstBtnTxt: string;
  @Input() secondBtnTxt: string;
  @Input() prefix: string;

  dropdownOpen = false;
  innerWidth: number;
  fullButtonSize = false;
  private readonly documentClickListener: () => void;

  get firstBtnIcon() {
    return (
      (this.prefix ? this.prefix + '-' : 'icon-') +
      this.activeBtn?.toLowerCase() +
      '-' +
      (this.dropdownOpen ? 'white' : 'black') +
      ' switcher-icon'
    );
  }

  get secondBtnIcon() {
    return (
      (this.prefix ? this.prefix + '-' : 'icon-') +
      (this.activeBtn !== this.firstBtn ? this.firstBtn : this.secondBtn)?.toLowerCase() +
      '-black' +
      ' switcher-icon'
    );
  }

  get chevronIcon() {
    return (
      'chevron-icon ' +
      'icon-chevron-down-' +
      (this.dropdownOpen ? 'white' : 'black') +
      (this.dropdownOpen ? ' chevron-icon-up' : '')
    );
  }

  constructor(
    private readonly el: ElementRef,
    private readonly renderer: Renderer2
  ) {
    this.documentClickListener = this.renderer.listen('document', 'click', (event: MouseEvent) => {
      this.onClickOutside(event);
    });
  }

  onClickOutside(event: MouseEvent) {
    if (this.dropdownOpen && !this.el.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }

  ngOnInit() {
    this.innerWidth = window.innerWidth;
    this.fullButtonSize = this.isFullButtonSize();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  handleValueChanges() {
    this.activeBtn = this.activeBtn === this.firstBtn ? this.secondBtn : this.firstBtn;
    this.toggleDropdown();
    this.changed.emit(this.activeBtn);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = window.innerWidth;
    this.fullButtonSize = this.isFullButtonSize();
  }

  isFullButtonSize() {
    return this.checkForScreenSize && this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  ngOnDestroy() {
    // Call the function to remove the event listener
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
}
