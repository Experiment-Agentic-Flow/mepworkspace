import { Component, Input, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { NgSelectComponent } from '@ng-select/ng-select';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent implements OnChanges, OnInit {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  _selectedStyleId: string = null;
  styles$: Observable<Style[]>;

  @Input() selectedStyle: string;
  @Input() dropdownPosition: string = 'auto';

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(public stylesFacade: StylesFacade, private stateService: StateService, private router: Router) {}

  /**
   * see: https://levelup.gitconnected.com/why-angular-input-setter-is-only-being-fired-once-53f1a66b1716
   */
  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        if (propName === 'selectedStyle') {
          const changedProp = changes[propName];
          this._selectedStyleId = changedProp.currentValue || 'default';
        }
      }
    }
  }

  ngOnInit(): void {
    this.setupStyles();
  }

  public onStyleSelectionChanged(style: Style) {
    this.styleSelectionChanged.emit(style.id);
  }

  onManageStyleClicked() {
    this.router.navigate(['/settings'], { state: { tabName: 'stylesList', isJobStyleLevelVisible: true } });
  }

  onStyleClosed() {
    this.styleComponent.blur();
  }

  setupStyles() {
    this.stateService.isIndustrySelectionEnabled$.pipe(take(1)).subscribe((isIndustrySelectionEnabled) => {
      this.styles$ = isIndustrySelectionEnabled ? this.stylesFacade.jobStyles$ : this.stylesFacade.companyStyles$;
    });
  }

  public openStyleSelector() {
    this.styleComponent.open();
  }
}
