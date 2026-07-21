import {
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import {
  DxDropDownButtonComponent,
  DxDropDownButtonModule,
  DxScrollViewModule,
  DxTextBoxModule,
} from 'devextreme-angular';

@Component({
  selector: 'mep-target-field-dropdown',
  templateUrl: './target-field-dropdown.component.html',
  styleUrls: ['./target-field-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DxDropDownButtonModule, DxTextBoxModule, DxScrollViewModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TargetFieldDropdownComponent {
  readonly options = input<string[]>([]);
  readonly disabled = input<boolean>(false);
  readonly fieldSelected = output<string>();

  @ViewChild(DxDropDownButtonComponent) private dropDownBtn?: DxDropDownButtonComponent;

  protected readonly searchText = signal('');
  protected readonly dropDownOptions = {
    width: 419,
    onHidden: () => this.searchText.set(''),
  };
  protected readonly filteredOptions = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    return q ? this.options().filter((o) => o.toLowerCase().includes(q)) : this.options();
  });

  protected onSearchChange(value: string): void {
    this.searchText.set(value);
    // Reposition dropdown after content size changes
    setTimeout(() => {
      this.dropDownBtn?.instance.getDataSource()?.reload();
      (this.dropDownBtn?.instance as any)._popup?.repaint();
    });
  }

  protected selectItem(option: string): void {
    this.fieldSelected.emit(option);
    this.dropDownBtn?.instance.close();
    this.searchText.set('');
  }
}
