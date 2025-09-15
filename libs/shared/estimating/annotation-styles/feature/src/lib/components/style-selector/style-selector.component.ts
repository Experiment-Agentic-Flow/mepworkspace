import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { DropdownPosition, NgSelectComponent } from '@ng-select/ng-select';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
  standalone: false,
})
export class StyleSelectorComponent implements OnChanges, OnInit, OnDestroy {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  @ViewChild('searchField') searchField: ElementRef;
  selectedStyleId: string = null;
  filteredStyles: Style[] = [];
  searchValue = '';

  private allStyles: Style[] = [];
  private unsubscribe$ = new Subject<void>();

  @Input() selectedStyle: string;
  @Input() dropdownPosition: DropdownPosition = 'auto';

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(
    public stylesFacade: StylesFacade,
    private router: Router
  ) {}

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

  onStyleSelectionChanged(style: Style) {
    if (!style?.id) {
      return;
    }

    this.styleSelectionChanged.emit(style.id);

    // In order to trigger the change event and call "changeFilter" function it is needed to lose focus from the
    // input search.
    // https://ultimatecourses.com/blog/difference-change-ngmodelchange-angular#:~:text=the%20user%20has-,blurred,
    // -the%20input
    this.searchField?.nativeElement.blur();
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
    this.stylesFacade.jobStyles$.pipe(takeUntil(this.unsubscribe$)).subscribe((styles) => {
      this.allStyles = this.filteredStyles = styles;
    });
  }

  clearStyleSearch() {
    this.searchValue = '';
    this.filterStyles(this.searchValue);
  }

  onManageStyleClicked() {
    this.router.navigate(['/settings'], { state: { tabName: 'stylesList' } });
  }

  onStyleClosed() {
    // When set active style using keyboard shortcuts, the displayed style input is still focused when the dropdown is
    // closed. If the input is still focused (instead of body) then the keyboard shortcuts doesn't work properly.
    this.styleComponent.blur();
  }

  openStyleSelector() {
    this.styleComponent.open();
  }
}
