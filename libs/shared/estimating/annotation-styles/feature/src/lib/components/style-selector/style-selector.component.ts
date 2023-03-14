import { Component, Input, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent implements OnChanges {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  _selectedStyleId: string = null;

  @Input() selectedStyle: string;
  @Input() dropdownPosition: string = 'auto';

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(public stylesFacade: StylesFacade, private router: Router) {}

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

  public onStyleSelectionChanged(style: Style) {
    this.styleSelectionChanged.emit(style.id);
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
