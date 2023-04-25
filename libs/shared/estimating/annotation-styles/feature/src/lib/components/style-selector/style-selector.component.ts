import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  SimpleChanges,
  OnChanges,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { NgSelectComponent } from '@ng-select/ng-select';
import { StateService } from '../../application-services/state.service';
import { switchMap, take } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent implements OnChanges, OnInit, OnDestroy {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  selectedStyleId: string = null;
  filteredStyles: Style[] = [];
  searchValue = '';

  private allStyles: Style[] = [];
  private unsubscribe$ = new Subject();

  @Input() selectedStyle: string;
  @Input() dropdownPosition: string = 'auto';

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(public stylesFacade: StylesFacade, private stateService: StateService, private router: Router) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  /**
   * see: https://levelup.gitconnected.com/why-angular-input-setter-is-only-being-fired-once-53f1a66b1716
   */
  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        if (propName === 'selectedStyle') {
          const changedProp = changes[propName];
          this.selectedStyleId = changedProp.currentValue || 'default';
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

  filterStyles(searchValue: string) {
    this.searchValue = searchValue;
    this.filteredStyles = this.allStyles.filter((style) =>
      searchValue ? style.name.toLocaleLowerCase().indexOf(searchValue.toLocaleLowerCase()) > -1 : true
    );
  }

  changeFilter($event) {
    // this is needed because ngModel is bound in both ng-select and the child input so it emits twice
    $event.stopPropagation();
  }

  setupStyles() {
    this.stateService.isIndustrySelectionEnabled$
      .pipe(
        takeUntil(this.unsubscribe$),
        switchMap((isIndustrySelectionEnabled) => {
          return isIndustrySelectionEnabled ? this.stylesFacade.jobStyles$ : this.stylesFacade.companyStyles$;
        })
      )
      .subscribe((styles) => {
        this.allStyles = this.filteredStyles = styles;
      });
  }

  clearStyleSearch() {
    this.searchValue = '';
    this.filterStyles(this.searchValue);
  }

  onManageStyleClicked() {
    this.router.navigate(['/settings'], { state: { tabName: 'stylesList', isJobStyleLevelVisible: true } });
  }

  onStyleClosed() {
    this.styleComponent.blur();
  }

  public openStyleSelector() {
    this.styleComponent.open();
  }
}
