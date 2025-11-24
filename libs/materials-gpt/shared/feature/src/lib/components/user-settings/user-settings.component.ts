import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Observable, take } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
  standalone: true,
  imports: [CommonModule, DxButtonModule, DxPopupModule],
})
export class UserSettingsComponent implements OnInit {
  @ViewChild('profileBtn', { static: false }) profileBtn: ElementRef;
  @Input() isMini = false;
  isVisible = false;
  userName: string;
  userEmail$: Observable<string>;
  popupOffsetMini = '70 -10';
  popupOffset = '285 -10';

  popupPosition = {
    my: 'left bottom',
    at: 'left bottom',
    of: null,
    offset: null,
  };

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  ngOnInit(): void {
    this.userEmail$ = this.mepAuthenticateFacade.userEmail$;
    this.mepAuthenticateFacade.userName$.pipe(take(1)).subscribe((name) => {
      this.userName = name;
    });
  }

  toggle(): void {
    this.popupPosition = {
      ...this.popupPosition,
      of: this.profileBtn?.nativeElement,
      offset: this.isMini ? this.popupOffsetMini : this.popupOffset,
    };
    this.isVisible = !this.isVisible;
  }

  onHidden(): void {
    this.isVisible = false;
  }

  logout(): void {
    this.mepAuthenticateFacade.logout();
  }
}
