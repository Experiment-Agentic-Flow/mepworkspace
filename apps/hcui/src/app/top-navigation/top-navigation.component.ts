import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { Router } from '@angular/router';
import { TopBarElements } from '@hcworkspace/data-models/estimate-models';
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
    isGainsightIconHidden: false,
    isMenuIconAndEstimateNameHidden: false,
    isSettingsCogHidden: false,
    isUserSettingsHidden: false,
    isEstimateIconLinkActive: true,
  };
  currentTopBarElements: TopBarElements;
  alive = true;
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  userName$: Observable<string>;
  headerIcon: string;

  @Output()
  hamburgerButtonIsClicked: EventEmitter<any> = new EventEmitter();

  @Output()
  homeButtonClicked: EventEmitter<any> = new EventEmitter();

  constructor(
    private router: Router,
    private productSetup: ProductSetupService,
    public navigationService: NavigationService,
  ) {
    this.topBarElements = this.defaultTopBarElements;

    this.menuItems$ = navigationService.menuItems$;
  }

  ngOnInit(): void {
    this.headerIcon =  this.productSetup.getHeaderIcon(false);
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
