import { Component, signal, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcBadgeComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  formatDate as formatDateHelper,
  formatFilterCountAriaLabel,
  formatFilterCountDisplay,
} from '@hcworkspace/fabui-design/shared/util';
import { LabelBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export interface WorkshopFilter {
  id: string;
  name: string;
}

export enum TeamMemberRole {
  Operator = 'Operator',
  Supervisor = 'Supervisor',
  QAInspector = 'QA Inspector',
  QualityControl = 'Quality Control',
  Technician = 'Technician',
  Engineer = 'Engineer',
  Manager = 'Manager',
  Maintenance = 'Maintenance',
  Lead = 'Lead',
}

export enum TeamMemberStatus {
  Active = 'Active',
  OnLeave = 'On Leave',
  Inactive = 'Inactive',
  Training = 'Training',
}

interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  status: 'valid' | 'expired' | 'expiring';
}

interface Skill {
  id: string;
  name: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface TeamMember {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
  workshopIds: string[];
  primaryWorkshopId: string;
  currentDepartmentId?: string;
  currentStationId?: string;
  skills: Skill[];
  certifications: Certification[];
  availability: {
    isAvailable: boolean;
    availableFrom?: Date;
    unavailableReason?: string;
  };
  hireDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

@Component({
  selector: 'fabui-settings-team-members',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcBadgeComponent,
    ModusWcLoaderComponent,
    LabelBadgeComponent,
  ],
  templateUrl: './settings-team-members.component.html',
  styleUrls: ['./settings-team-members.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsTeamMembersComponent {
  readonly formatFilterCountDisplay = formatFilterCountDisplay;
  readonly formatFilterCountAriaLabel = formatFilterCountAriaLabel;
  private toastService = inject(MepToastService);

  workshops = input<WorkshopFilter[]>([]);

  teamMembers = signal<TeamMember[]>([
    {
      id: 'tm-1',
      employeeId: 'EMP001',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+1 (555) 234-5678',
      role: TeamMemberRole.Supervisor,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-1',
      currentStationId: 'st-1',
      skills: [
        { id: 'sk-1', name: 'CNC Operation', category: 'Machining', level: 'expert' },
        { id: 'sk-2', name: 'Quality Control', category: 'QA', level: 'advanced' },
        { id: 'sk-3', name: 'Team Leadership', category: 'Management', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'CNC Operator Level 3',
          issuer: 'NIMS',
          issueDate: new Date('2022-01-15'),
          expiryDate: new Date('2027-01-15'),
          status: 'valid',
        },
        { id: 'cert-2', name: 'Safety Supervisor', issuer: 'OSHA', issueDate: new Date('2023-06-01'), status: 'valid' },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-03-10'),
      createdAt: new Date('2019-03-10'),
      updatedAt: new Date('2024-11-20'),
    },
    {
      id: 'tm-2',
      employeeId: 'EMP002',
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael.chen@example.com',
      phone: '+1 (555) 345-6789',
      role: TeamMemberRole.Operator,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-1',
      currentStationId: 'st-2',
      skills: [
        { id: 'sk-4', name: 'Drilling', category: 'Machining', level: 'advanced' },
        { id: 'sk-5', name: 'Blueprint Reading', category: 'Technical', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-3',
          name: 'Drill Press Operator',
          issuer: 'Trade School',
          issueDate: new Date('2021-09-01'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-07-15'),
      createdAt: new Date('2020-07-15'),
      updatedAt: new Date('2024-11-15'),
    },
    {
      id: 'tm-3',
      employeeId: 'EMP003',
      firstName: 'Jessica',
      lastName: 'Martinez',
      email: 'jessica.martinez@example.com',
      phone: '+1 (555) 456-7890',
      role: TeamMemberRole.Technician,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-2',
      currentStationId: 'st-4',
      skills: [
        { id: 'sk-6', name: 'MIG Welding', category: 'Welding', level: 'expert' },
        { id: 'sk-7', name: 'TIG Welding', category: 'Welding', level: 'advanced' },
        { id: 'sk-8', name: 'Welding Inspection', category: 'QA', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-4',
          name: 'Certified Welder',
          issuer: 'AWS',
          issueDate: new Date('2021-03-20'),
          expiryDate: new Date('2026-03-20'),
          status: 'valid',
        },
        { id: 'cert-5', name: 'Advanced Welding', issuer: 'AWS', issueDate: new Date('2023-01-10'), status: 'valid' },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2018-11-05'),
      createdAt: new Date('2018-11-05'),
      updatedAt: new Date('2024-10-30'),
    },
    {
      id: 'tm-4',
      employeeId: 'EMP004',
      firstName: 'David',
      lastName: 'Thompson',
      email: 'david.thompson@example.com',
      phone: '+1 (555) 567-8901',
      role: TeamMemberRole.QAInspector,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      currentDepartmentId: 'dept-2',
      skills: [
        { id: 'sk-9', name: 'Visual Inspection', category: 'QA', level: 'expert' },
        { id: 'sk-10', name: 'CMM Operation', category: 'Measurement', level: 'advanced' },
        { id: 'sk-11', name: 'NDT Testing', category: 'QA', level: 'intermediate' },
      ],
      certifications: [
        {
          id: 'cert-6',
          name: 'QA Inspector Level 2',
          issuer: 'ASQ',
          issueDate: new Date('2022-05-15'),
          expiryDate: new Date('2027-05-15'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2020-01-20'),
      createdAt: new Date('2020-01-20'),
      updatedAt: new Date('2024-11-25'),
    },
    {
      id: 'tm-5',
      employeeId: 'EMP005',
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@example.com',
      phone: '+1 (555) 678-9012',
      role: TeamMemberRole.Engineer,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      skills: [
        { id: 'sk-12', name: 'Process Engineering', category: 'Engineering', level: 'expert' },
        { id: 'sk-13', name: 'CAD Design', category: 'Design', level: 'advanced' },
        { id: 'sk-14', name: 'Lean Manufacturing', category: 'Process Improvement', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-7',
          name: 'Professional Engineer',
          issuer: 'PE Board',
          issueDate: new Date('2019-08-01'),
          status: 'valid',
        },
        {
          id: 'cert-8',
          name: 'Six Sigma Green Belt',
          issuer: 'ASQ',
          issueDate: new Date('2022-11-10'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2017-05-15'),
      createdAt: new Date('2017-05-15'),
      updatedAt: new Date('2024-11-22'),
    },
    {
      id: 'tm-6',
      employeeId: 'EMP006',
      firstName: 'James',
      lastName: 'Wilson',
      email: 'james.wilson@example.com',
      phone: '+1 (555) 789-0123',
      role: TeamMemberRole.Maintenance,
      status: TeamMemberStatus.Active,
      workshopIds: ['ws-1', 'ws-2'],
      primaryWorkshopId: 'ws-1',
      skills: [
        { id: 'sk-15', name: 'Electrical Systems', category: 'Maintenance', level: 'advanced' },
        { id: 'sk-16', name: 'Hydraulics', category: 'Maintenance', level: 'intermediate' },
        { id: 'sk-17', name: 'Preventive Maintenance', category: 'Maintenance', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-9',
          name: 'Industrial Electrician',
          issuer: 'State Board',
          issueDate: new Date('2021-02-28'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: true },
      hireDate: new Date('2019-09-01'),
      createdAt: new Date('2019-09-01'),
      updatedAt: new Date('2024-11-18'),
    },
    {
      id: 'tm-7',
      employeeId: 'EMP007',
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@example.com',
      phone: '+1 (555) 890-1234',
      role: TeamMemberRole.Operator,
      status: TeamMemberStatus.Training,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      currentStationId: 'st-6',
      skills: [
        { id: 'sk-18', name: 'Assembly', category: 'Assembly', level: 'beginner' },
        { id: 'sk-19', name: 'Hand Tools', category: 'General', level: 'intermediate' },
      ],
      certifications: [],
      availability: { isAvailable: true },
      hireDate: new Date('2024-09-15'),
      createdAt: new Date('2024-09-15'),
      updatedAt: new Date('2024-11-27'),
    },
    {
      id: 'tm-8',
      employeeId: 'EMP008',
      firstName: 'Robert',
      lastName: 'Garcia',
      email: 'robert.garcia@example.com',
      phone: '+1 (555) 901-2345',
      role: TeamMemberRole.Lead,
      status: TeamMemberStatus.OnLeave,
      workshopIds: ['ws-2'],
      primaryWorkshopId: 'ws-2',
      currentDepartmentId: 'dept-3',
      skills: [
        { id: 'sk-20', name: 'Assembly Line Management', category: 'Management', level: 'expert' },
        { id: 'sk-21', name: 'Production Scheduling', category: 'Planning', level: 'advanced' },
      ],
      certifications: [
        {
          id: 'cert-10',
          name: 'Production Lead',
          issuer: 'Industry Cert',
          issueDate: new Date('2021-07-01'),
          status: 'valid',
        },
      ],
      availability: { isAvailable: false, availableFrom: new Date('2024-12-15'), unavailableReason: 'Medical Leave' },
      hireDate: new Date('2018-03-12'),
      createdAt: new Date('2018-03-12'),
      updatedAt: new Date('2024-11-01'),
    },
  ]);

  teamLoading = signal(false);
  teamSearchQuery = signal('');
  selectedWorkshopFilter = signal<string>('all');
  roleFilter = signal<TeamMemberRole | 'all'>('all');
  statusFilter = signal<TeamMemberStatus | 'all'>('all');
  showWorkshopDropdown = signal(false);
  showRoleDropdown = signal(false);
  showStatusDropdown = signal(false);

  roleOptions = Object.values(TeamMemberRole);
  statusOptions = Object.values(TeamMemberStatus);

  filteredTeamMembers = computed(() => {
    let filtered = this.teamMembers();
    const query = this.teamSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(
        (m) =>
          m.firstName.toLowerCase().includes(query) ||
          m.lastName.toLowerCase().includes(query) ||
          m.email.toLowerCase().includes(query)
      );
    }
    if (this.selectedWorkshopFilter() !== 'all') {
      filtered = filtered.filter((m) => m.workshopIds.includes(this.selectedWorkshopFilter()));
    }
    if (this.roleFilter() !== 'all') {
      filtered = filtered.filter((m) => m.role === this.roleFilter());
    }
    if (this.statusFilter() !== 'all') {
      filtered = filtered.filter((m) => m.status === this.statusFilter());
    }
    return filtered;
  });

  onTeamSearchChange(event: unknown): void {
    const ev = event as { detail?: { value?: string }; target?: { value?: string } };
    const value = ev.detail?.value ?? (ev as { detail?: string }).detail ?? ev.target?.value ?? '';
    this.teamSearchQuery.set(String(value));
  }

  toggleWorkshopFilter(): void {
    this.showWorkshopDropdown.update((v) => !v);
    if (this.showWorkshopDropdown()) {
      this.showRoleDropdown.set(false);
      this.showStatusDropdown.set(false);
    }
  }

  selectWorkshopFilter(id: string): void {
    this.selectedWorkshopFilter.set(id);
    this.showWorkshopDropdown.set(false);
  }

  getWorkshopFilterLabel(): string {
    const id = this.selectedWorkshopFilter();
    if (id === 'all') return 'All Workshops';
    const workshop = this.workshops().find((w) => w.id === id);
    return workshop ? workshop.name : 'Select Workshop';
  }

  toggleRoleFilter(): void {
    this.showRoleDropdown.update((v) => !v);
    if (this.showRoleDropdown()) {
      this.showWorkshopDropdown.set(false);
      this.showStatusDropdown.set(false);
    }
  }

  selectRoleFilter(role: TeamMemberRole | 'all'): void {
    this.roleFilter.set(role);
    this.showRoleDropdown.set(false);
  }

  getRoleFilterLabel(): string {
    return this.roleFilter() === 'all' ? 'All Roles' : this.roleFilter();
  }

  toggleStatusFilter(): void {
    this.showStatusDropdown.update((v) => !v);
    if (this.showStatusDropdown()) {
      this.showWorkshopDropdown.set(false);
      this.showRoleDropdown.set(false);
    }
  }

  selectStatusFilter(status: TeamMemberStatus | 'all'): void {
    this.statusFilter.set(status);
    this.showStatusDropdown.set(false);
  }

  getStatusFilterLabel(): string {
    return this.statusFilter() === 'all' ? 'All Statuses' : this.statusFilter();
  }

  hasActiveTeamFilters(): boolean {
    return (
      this.teamSearchQuery() !== '' ||
      this.selectedWorkshopFilter() !== 'all' ||
      this.roleFilter() !== 'all' ||
      this.statusFilter() !== 'all'
    );
  }

  clearTeamFilters(): void {
    this.teamSearchQuery.set('');
    this.selectedWorkshopFilter.set('all');
    this.roleFilter.set('all');
    this.statusFilter.set('all');
  }

  onCreateTeamMember(): void {
    this.toastService.info('Create team member functionality coming soon!');
  }

  onEditTeamMember(member: TeamMember): void {
    this.toastService.info(`Edit ${member.firstName} ${member.lastName} - functionality coming soon!`);
  }

  getTeamMemberInitials(member: TeamMember): string {
    return `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
  }

  getTeamMemberAvatarColor(member: TeamMember): string {
    const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];
    const hash = (member.firstName + member.lastName).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  getTeamMemberStatusColor(status: TeamMemberStatus): string {
    switch (status) {
      case TeamMemberStatus.Active:
        return 'success';
      case TeamMemberStatus.OnLeave:
        return 'warning';
      case TeamMemberStatus.Training:
        return 'primary';
      case TeamMemberStatus.Inactive:
        return 'tertiary';
      default:
        return 'secondary';
    }
  }

  getWorkshopName(workshopId: string): string {
    const workshop = this.workshops().find((w) => w.id === workshopId);
    return workshop ? workshop.name : workshopId;
  }

  getAllWorkshopNames(member: TeamMember): string {
    return member.workshopIds.map((id) => this.getWorkshopName(id)).join(', ');
  }

  formatDate = formatDateHelper;
}
