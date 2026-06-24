import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LineStyleViewerComponent, PointStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DropdownPosition, NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-style-selector',
  imports: [
    DxTooltipModule,
    FormsModule,
    LineStyleViewerComponent,
    NgSelectModule,
    PointStyleViewerComponent,
    TranslocoDirective,
  ],
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StyleSelectorComponent {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  @ViewChild('searchField') searchField: ElementRef;

  private readonly allStyles = toSignal(this.stylesFacade.jobStyles$);

  readonly searchValue = signal('');
  readonly filteredStyles = computed(() => {
    return this.allStyles().filter((style) =>
      this.searchValue() ? style.name.toLocaleLowerCase().indexOf(this.searchValue().toLocaleLowerCase()) > -1 : true
    );
  });

  readonly selectedStyleId = input.required<string>();
  readonly dropdownPosition = input<DropdownPosition>('auto');

  readonly styleSelectionChanged = output<string>();

  constructor(
    private stylesFacade: StylesFacade,
    private router: Router
  ) {}

  clearStyleSearch() {
    this.searchValue.set('');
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
