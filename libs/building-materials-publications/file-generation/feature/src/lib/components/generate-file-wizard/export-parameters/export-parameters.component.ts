import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
  input,
  OnInit,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  ExportParameters,
  FieldSet,
  Format,
  WIZARD_STEPS_TITLE,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ISelectOption, IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

@Component({
  selector: 'mep-export-parameters',
  imports: [SharedUserInterfaceMepSpinnerModule],
  templateUrl: './export-parameters.component.html',
  styleUrls: ['./export-parameters.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ExportParametersComponent implements OnInit {
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected readonly title = WIZARD_STEPS_TITLE.exportParameters;

  readonly value = input<ExportParameters>(null);
  readonly errors = input<Record<string, string[]>>(null);
  readonly exportParametersChanged = output<Partial<ExportParameters>>();

  readonly formats = toSignal<Format[]>(this.fileGenerationFacade.formats$, { initialValue: null });
  readonly fieldSets = toSignal<FieldSet[]>(this.fileGenerationFacade.fieldSets$, { initialValue: null });
  readonly formatsOptions = computed<ISelectOption[]>(
    () => this.formats()?.map((format) => ({ label: format.name, value: `${format.key}` })) ?? []
  );
  readonly fieldSetsOptions = computed<ISelectOption[]>(
    () => this.fieldSets()?.map((fieldSet) => ({ label: fieldSet.name, value: `${fieldSet.key}` })) ?? []
  );
  readonly publicationTypeOptions = computed<ISelectOption[]>(() => {
    const publicationType = this.value()?.publicationType;
    return publicationType ? [{ label: publicationType, value: publicationType }] : [];
  });
  readonly loading = computed(() => !this.formats() || !this.fieldSets());
  readonly formFieldsErrors = computed<Record<string, IInputFeedbackProp> | null>(() =>
    this.mapFormFieldsErrors(this.errors())
  );

  ngOnInit(): void {
    this.fileGenerationFacade.getFormats();
    this.fileGenerationFacade.getFieldSets();
  }

  inputChanged(event: CustomEvent): void {
    const { name, value } = event.target as HTMLInputElement;
    this.exportParametersChanged.emit({ [name]: value } as Partial<ExportParameters>);
  }

  private mapFormFieldsErrors(errors: Record<string, string[]>): Record<string, IInputFeedbackProp> | null {
    if (!errors) {
      return null;
    }

    return Object.fromEntries(
      Object.entries(errors).map(([key, value]) => [key, { level: 'error', message: value.join(', ') }])
    );
  }
}
