import { ChangeDetectionStrategy, Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent, ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

export interface ContactsFormData {
  projectManager: string;
  shopForeman: string;
  siteSuperintendent: string;
}

export interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'superintendent')[];
  lastUsed: number;
  initials?: string;
}

@Component({
  selector: 'fabui-wizard-step5-contacts',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent, ModusWcTextInputComponent],
  templateUrl: './step5-contacts.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step5ContactsComponent implements OnInit {
  // Inputs
  readonly initialData = input<Partial<ContactsFormData> | null>(null);
  readonly savedContacts = input<SavedContact[]>([]);

  // Outputs
  readonly valueChange = output<ContactsFormData>();

  // Local state
  readonly projectManager = signal<string>('');
  readonly shopForeman = signal<string>('');
  readonly siteSuperintendent = signal<string>('');

  constructor() {
    // Initialize from input when it changes
    effect(() => {
      const data = this.initialData();
      if (data) {
        if (data.projectManager) this.projectManager.set(data.projectManager);
        if (data.shopForeman) this.shopForeman.set(data.shopForeman);
        if (data.siteSuperintendent) this.siteSuperintendent.set(data.siteSuperintendent);
      }
    });
  }

  ngOnInit(): void {
    // Initialize with data if provided
    const data = this.initialData();
    if (data) {
      if (data.projectManager) this.projectManager.set(data.projectManager);
      if (data.shopForeman) this.shopForeman.set(data.shopForeman);
      if (data.siteSuperintendent) this.siteSuperintendent.set(data.siteSuperintendent);
    }
  }

  readonly showPMDropdown = signal(false);
  readonly showForemanDropdown = signal(false);
  readonly showSuperintendentDropdown = signal(false);

  // Computed
  readonly filteredPMContacts = computed(() => this.getFilteredContacts('pm', this.projectManager()));
  readonly filteredForemanContacts = computed(() => this.getFilteredContacts('foreman', this.shopForeman()));
  readonly filteredSuperintendentContacts = computed(() =>
    this.getFilteredContacts('superintendent', this.siteSuperintendent())
  );

  // Methods
  getFilteredContacts(role: 'pm' | 'foreman' | 'superintendent', searchTerm: string): SavedContact[] {
    let filtered = this.savedContacts();

    // Role-based filtering: prioritize contacts who have been used in this role before
    filtered = [...filtered].sort((a, b) => {
      const aHasRole = a.roles.includes(role);
      const bHasRole = b.roles.includes(role);

      if (aHasRole && !bHasRole) return -1;
      if (!aHasRole && bHasRole) return 1;

      return b.lastUsed - a.lastUsed;
    });

    // Apply search filter if there's a search term
    if (searchTerm && searchTerm.trim().length > 0) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(term) || (contact.email && contact.email.toLowerCase().includes(term))
      );
    }

    return filtered.slice(0, 5);
  }

  onContactInput(role: 'pm' | 'foreman' | 'superintendent', event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);

    if (role === 'pm') {
      this.projectManager.set(value);
      this.showPMDropdown.set(true);
    } else if (role === 'foreman') {
      this.shopForeman.set(value);
      this.showForemanDropdown.set(true);
    } else if (role === 'superintendent') {
      this.siteSuperintendent.set(value);
      this.showSuperintendentDropdown.set(true);
    }

    this.emitValueChange();
  }

  onContactFocus(role: 'pm' | 'foreman' | 'superintendent'): void {
    if (role === 'pm') {
      this.showPMDropdown.set(true);
    } else if (role === 'foreman') {
      this.showForemanDropdown.set(true);
    } else if (role === 'superintendent') {
      this.showSuperintendentDropdown.set(true);
    }
  }

  onContactBlur(role: 'pm' | 'foreman' | 'superintendent'): void {
    setTimeout(() => {
      if (role === 'pm') {
        this.showPMDropdown.set(false);
      } else if (role === 'foreman') {
        this.showForemanDropdown.set(false);
      } else if (role === 'superintendent') {
        this.showSuperintendentDropdown.set(false);
      }
    }, 200);
  }

  selectContact(role: 'pm' | 'foreman' | 'superintendent', name: string): void {
    if (role === 'pm') {
      this.projectManager.set(name);
      this.showPMDropdown.set(false);
    } else if (role === 'foreman') {
      this.shopForeman.set(name);
      this.showForemanDropdown.set(false);
    } else if (role === 'superintendent') {
      this.siteSuperintendent.set(name);
      this.showSuperintendentDropdown.set(false);
    }

    this.emitValueChange();
  }

  private emitValueChange(): void {
    this.valueChange.emit({
      projectManager: this.projectManager(),
      shopForeman: this.shopForeman(),
      siteSuperintendent: this.siteSuperintendent(),
    });
  }
}
