import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  output,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  ModusWcBadgeComponent,
  ModusWcTextInputComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

interface KeyContactsFormData {
  foreman: string;
  projectManager: string;
  architect: string;
  constructionManager: string;
  superintendent: string;
  fieldEngineer: string;
}

interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer')[];
  lastUsed: number;
  initials?: string;
}

type ContactRole = 'foreman' | 'pm' | 'architect' | 'cm' | 'superintendent' | 'engineer';

@Component({
  selector: 'fabui-key-contacts-section',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcBadgeComponent,
    ModusWcTextInputComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './key-contacts-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeyContactsSectionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Inputs from parent
  readonly initialData = input<Partial<KeyContactsFormData> | null>(null);
  readonly savedContacts = input<SavedContact[]>([]);
  readonly showForemanDropdown = input<boolean>(false);
  readonly showPMDropdown = input<boolean>(false);
  readonly showArchitectDropdown = input<boolean>(false);
  readonly showCMDropdown = input<boolean>(false);
  readonly showSuperintendentDropdown = input<boolean>(false);
  readonly showEngineerDropdown = input<boolean>(false);

  // Outputs to parent
  readonly valueChange = output<Partial<KeyContactsFormData>>();
  readonly validityChange = output<boolean>();
  readonly contactInputChange = output<{ role: ContactRole; value: string }>();
  readonly contactFocus = output<ContactRole>();
  readonly contactBlur = output<ContactRole>();
  readonly contactSelected = output<{ role: ContactRole; name: string }>();

  // Reactive Form
  readonly form = this.fb.group({
    foreman: [''],
    projectManager: [''],
    architect: [''],
    constructionManager: [''],
    superintendent: [''],
    fieldEngineer: [''],
  });

  // Computed filtered contacts for each role
  readonly filteredForeman = computed(() => this.getFilteredContacts('foreman'));
  readonly filteredPM = computed(() => this.getFilteredContacts('pm'));
  readonly filteredArchitect = computed(() => this.getFilteredContacts('architect'));
  readonly filteredCM = computed(() => this.getFilteredContacts('cm'));
  readonly filteredSuperintendent = computed(() => this.getFilteredContacts('superintendent'));
  readonly filteredEngineer = computed(() => this.getFilteredContacts('engineer'));

  constructor() {
    // Initialize with data if provided
    effect(() => {
      const data = this.initialData();
      if (data) {
        this.form.patchValue({
          foreman: data.foreman || '',
          projectManager: data.projectManager || '',
          architect: data.architect || '',
          constructionManager: data.constructionManager || '',
          superintendent: data.superintendent || '',
          fieldEngineer: data.fieldEngineer || '',
        });
      }
    });

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      this.valueChange.emit(values as Partial<KeyContactsFormData>);
    });

    // Emit validity changes to parent
    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

  ngOnInit(): void {
    const data = this.initialData();
    if (data) {
      this.form.patchValue({
        foreman: data.foreman || '',
        projectManager: data.projectManager || '',
        architect: data.architect || '',
        constructionManager: data.constructionManager || '',
        superintendent: data.superintendent || '',
        fieldEngineer: data.fieldEngineer || '',
      });
    }
  }

  // Get filtered contacts for a role
  getFilteredContacts(role: ContactRole): SavedContact[] {
    const contacts = this.savedContacts();
    const fieldValue = this.form.get(this.getFieldName(role))?.value?.toLowerCase() || '';
    if (!fieldValue) return contacts.filter((c) => c.roles.includes(role));
    return contacts.filter(
      (c) => c.name.toLowerCase().includes(fieldValue) && (fieldValue.length > 0 || c.roles.includes(role))
    );
  }

  // Map role to form field name
  private getFieldName(role: ContactRole): keyof KeyContactsFormData {
    const map: Record<ContactRole, keyof KeyContactsFormData> = {
      foreman: 'foreman',
      pm: 'projectManager',
      architect: 'architect',
      cm: 'constructionManager',
      superintendent: 'superintendent',
      engineer: 'fieldEngineer',
    };
    return map[role];
  }

  // Generate initials for contact avatar
  generateInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  // Modus Bridge Pattern handlers
  onContactChange(role: ContactRole, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get(this.getFieldName(role))?.setValue(value);
    this.contactInputChange.emit({ role, value });
  }

  onContactFocus(role: ContactRole): void {
    this.contactFocus.emit(role);
  }

  onContactBlur(role: ContactRole): void {
    this.contactBlur.emit(role);
  }

  onContactSelect(role: ContactRole, contactName: string): void {
    this.form.get(this.getFieldName(role))?.setValue(contactName);
    this.contactSelected.emit({ role, name: contactName });
  }
}
