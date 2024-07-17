import { Component, OnDestroy, OnInit } from '@angular/core';
import { filter, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {

  private unsubscribe = new Subject<void>();
  dataSource = [
    {
      id: 1,
      projectName: 'Westminster Building'
    },
    {
      id: 2,
      projectName: 'Children’s Hospital #223'
    },
  ];

  constructor(private translocoService: TranslocoService,
              private navigationFacade: NavigationFacade) {
  }

  ngOnInit() {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && !event.payload.scope),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.navigationFacade.setUserSettings([
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          },
        ]);
      });
  }

  changeDropDownBoxValue(e) {
    console.log(e.value);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
