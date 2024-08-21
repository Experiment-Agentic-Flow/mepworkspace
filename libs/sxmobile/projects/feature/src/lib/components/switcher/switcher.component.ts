import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { DeviceWidth } from "../../assets/constants/device-width.constants";

@Component({
  selector: 'mep-switcher',
  templateUrl: './switcher.component.html',
  styleUrl: './switcher.component.scss',
})
export class SwitcherComponent implements OnInit {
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
  private imagesPath = '/assets/images/';

  get firstBtnImgSrc() {
    return (
      this.imagesPath +
      (this.prefix ? this.prefix + '-' : '') +
      this.activeBtn.toLowerCase() +
      '-' +
      (this.dropdownOpen ? 'white' : 'black') +
      '.svg'
    );
  }

  get secondBtnImgSrc() {
    return (
      this.imagesPath +
      (this.prefix ? this.prefix + '-' : '') +
      (this.activeBtn !== this.firstBtn ? this.firstBtn : this.secondBtn).toLowerCase() +
      '-black.svg'
    );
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
}
