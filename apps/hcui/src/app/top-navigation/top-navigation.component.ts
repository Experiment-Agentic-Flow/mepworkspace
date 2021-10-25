import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { Observable } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { ProductSetupService } from '../services/product-setup.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss'],
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  @Input('topBarElements') set topBarElements(value: TopBarElements) {
    this.currentTopBarElements = value ? value : this.defaultTopBarElements;
  }
  @Input() title: string;

  defaultTopBarElements: TopBarElements = {
    isToggleAndTitleHidden: false,
    isApplicationIconInteractive: true,
    isGainsightHidden: false,
    isUserSettingsHidden: false,
  };
  currentTopBarElements: TopBarElements;
  alive = true;
  menuItems$ = this.navigationService.menuItems$;
  userName$: Observable<string>;
  headerIcon: string;

  @Output()
  hamburgerButtonIsClicked: EventEmitter<any> = new EventEmitter();

  @Output()
  homeButtonClicked: EventEmitter<any> = new EventEmitter();

  constructor(private productSetup: ProductSetupService, public navigationService: NavigationService) {
    this.topBarElements = this.defaultTopBarElements;
  }

  ngOnInit(): void {
    this.headerIcon = this.productSetup.getHeaderIcon();
  }

  toggleSidebar() {
    this.hamburgerButtonIsClicked.emit();
  }

  goToHome() {
    this.homeButtonClicked.emit();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
