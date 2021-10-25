import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NavigationService } from '../services/navigation.service';
import { ProductSetupService } from '../services/product-setup.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss'],
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  menuItems$ = this.navigationService.menuItems$;
  userName$: Observable<string>;
  title$ = this.navigationFacade.title$;

  currentTopBarElements: TopBarElements;
  headerIcon: string;

  defaultTopBarElements: TopBarElements = {
    isToggleAndTitleHidden: false,
    isApplicationIconInteractive: true,
    isGainsightHidden: false,
    isUserSettingsHidden: false,
  };

  @Output()
  hamburgerButtonIsClicked: EventEmitter<any> = new EventEmitter();

  @Output()
  homeButtonClicked: EventEmitter<any> = new EventEmitter();

  constructor(
    private productSetup: ProductSetupService,
    public navigationService: NavigationService,
    private navigationFacade: NavigationFacade
  ) {
    this.currentTopBarElements = this.defaultTopBarElements;
  }

  ngOnInit(): void {
    this.headerIcon = this.productSetup.getHeaderIcon();

    this.navigationFacade.topbarElements$.pipe(takeUntil(this.unsubscribe$)).subscribe((topBarElements) => {
      this.currentTopBarElements = topBarElements ?? this.defaultTopBarElements;
    });
  }

  toggleSidebar() {
    this.hamburgerButtonIsClicked.emit();
  }

  goToHome() {
    this.homeButtonClicked.emit();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
