import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { DeviceWidth } from "../../assets/constants/device-width.constants";

@Component({
  selector: 'mep-switcher',
  templateUrl: './switcher.component.html',
  styleUrl: './switcher.component.scss',
})
export class SwitcherComponent implements OnInit, OnChanges {
  @Output() firstBtnActive: EventEmitter<boolean> = new EventEmitter<boolean>();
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

  ngOnInit() {
    this.innerWidth = window.innerWidth;
    this.fullButtonSize = this.isFullButtonSize();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!this.firstBtnTxt) {
      debugger
      this.firstBtnTxt = this.firstBtn;
    }
    if (!this.secondBtnTxt) {
      this.secondBtnTxt = this.secondBtn;
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  handleValueChanges() {
    this.activeBtn = this.activeBtn === this.firstBtn ? this.secondBtn : this.firstBtn;
    this.toggleDropdown();
    this.firstBtnActive.emit(this.activeBtn === this.firstBtn);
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
