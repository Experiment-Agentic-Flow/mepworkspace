import { Component, signal, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export interface Workshop {
  id: string;
  name: string;
  code: string;
  status: 'planning' | 'active' | 'maintenance' | 'inactive';
  location?: string;
  departmentCount?: number;
}

export interface WorkshopNode {
  workshop: Workshop;
  departments: DepartmentNode[];
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

export interface Department {
  id: string;
  workshopId: string;
  name: string;
  code: string;
  color: string;
  status: 'active' | 'maintenance' | 'inactive';
  stationCount?: number;
}

export interface DepartmentNode {
  department: Department;
  stations: StationNode[];
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

export interface Station {
  id: string;
  departmentId: string;
  workshopId: string;
  name: string;
  code: string;
  status: 'operational' | 'maintenance' | 'down';
  currentUtilization?: number;
  equipmentCount?: number;
}

export interface StationNode {
  station: Station;
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

@Component({
  selector: 'fabui-settings-shop-structure',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
  ],
  templateUrl: './settings-shop-structure.component.html',
  styleUrls: ['./settings-shop-structure.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShopStructureComponent {
  private toastService = inject(MepToastService);

  isMobileViewport = input<boolean>(false);

  workshops = signal<Workshop[]>([
    {
      id: 'ws-1',
      name: 'Main Fabrication Shop',
      code: 'MFS',
      status: 'active',
      location: 'Building A',
      departmentCount: 2,
    },
    {
      id: 'ws-2',
      name: 'Assembly Workshop',
      code: 'ASW',
      status: 'active',
      location: 'Building B',
      departmentCount: 1,
    },
  ]);

  departments = signal<Department[]>([
    {
      id: 'dept-1',
      workshopId: 'ws-1',
      name: 'Cutting & Drilling',
      code: 'CD',
      color: '#14b8a6',
      status: 'active',
      stationCount: 3,
    },
    {
      id: 'dept-2',
      workshopId: 'ws-1',
      name: 'Welding & Finishing',
      code: 'WF',
      color: '#ef4444',
      status: 'active',
      stationCount: 2,
    },
    {
      id: 'dept-3',
      workshopId: 'ws-2',
      name: 'Final Assembly',
      code: 'FA',
      color: '#8b5cf6',
      status: 'active',
      stationCount: 2,
    },
  ]);

  stations = signal<Station[]>([
    {
      id: 'st-1',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'CNC Cutting Station',
      code: 'CNC-1',
      status: 'operational',
      currentUtilization: 85,
      equipmentCount: 2,
    },
    {
      id: 'st-2',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station A',
      code: 'DR-A',
      status: 'operational',
      currentUtilization: 72,
      equipmentCount: 1,
    },
    {
      id: 'st-3',
      workshopId: 'ws-1',
      departmentId: 'dept-1',
      name: 'Drilling Station B',
      code: 'DR-B',
      status: 'maintenance',
      currentUtilization: 0,
      equipmentCount: 1,
    },
    {
      id: 'st-4',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Welding Station',
      code: 'WLD-1',
      status: 'operational',
      currentUtilization: 91,
      equipmentCount: 3,
    },
    {
      id: 'st-5',
      workshopId: 'ws-1',
      departmentId: 'dept-2',
      name: 'Finishing Station',
      code: 'FIN-1',
      status: 'operational',
      currentUtilization: 68,
      equipmentCount: 2,
    },
    {
      id: 'st-6',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Assembly Line 1',
      code: 'ASM-1',
      status: 'operational',
      currentUtilization: 78,
      equipmentCount: 4,
    },
    {
      id: 'st-7',
      workshopId: 'ws-2',
      departmentId: 'dept-3',
      name: 'Quality Check Station',
      code: 'QC-1',
      status: 'operational',
      currentUtilization: 64,
      equipmentCount: 1,
    },
  ]);

  shopLoading = signal(false);
  expandedWorkshopIds = signal<Set<string>>(new Set(['ws-1']));
  expandedDepartmentIds = signal<Set<string>>(new Set(['dept-1']));

  treeData = computed<WorkshopNode[]>(() => {
    const ws = this.workshops();
    const depts = this.departments();
    const sts = this.stations();
    const expandedWs = this.expandedWorkshopIds();
    const expandedDepts = this.expandedDepartmentIds();

    return ws.map((workshop) => ({
      workshop,
      departments: depts
        .filter((d) => d.workshopId === workshop.id)
        .map((department) => ({
          department,
          stations: sts
            .filter((s) => s.departmentId === department.id)
            .map((station) => ({
              station,
              isExpanded: false,
            })),
          isExpanded: expandedDepts.has(department.id),
        })),
      isExpanded: expandedWs.has(workshop.id),
    }));
  });

  toggleWorkshop(workshopNode: WorkshopNode): void {
    const id = workshopNode.workshop.id;
    this.expandedWorkshopIds.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  }

  toggleDepartment(departmentNode: DepartmentNode): void {
    const id = departmentNode.department.id;
    this.expandedDepartmentIds.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  }

  onAddWorkshop(): void {
    const newWorkshop: Workshop = {
      id: `temp-workshop-${Date.now()}`,
      name: 'New Workshop',
      code: 'NEW',
      status: 'planning',
      location: '',
      departmentCount: 0,
    };
    this.workshops.update((w) => [...w, newWorkshop]);
    this.expandedWorkshopIds.update((set) => new Set([...set, newWorkshop.id]));
    setTimeout(() => {
      const tree = this.treeData();
      const newNode = tree.find((n) => n.workshop.id === newWorkshop.id);
      if (newNode) {
        newNode.isEditing = true;
        newNode.isNew = true;
      }
    }, 0);
  }

  onEditWorkshop(_workshop: Workshop, workshopNode: WorkshopNode): void {
    workshopNode.isEditing = true;
  }

  onSaveWorkshop(workshopNode: WorkshopNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Workshop name cannot be empty');
      return;
    }
    workshopNode.workshop.name = newName.trim();
    workshopNode.isEditing = false;
    if (workshopNode.isNew) workshopNode.isNew = false;
  }

  onCancelWorkshop(workshopNode: WorkshopNode): void {
    if (workshopNode.isNew) {
      this.workshops.update((w) => w.filter((x) => x.id !== workshopNode.workshop.id));
    } else {
      workshopNode.isEditing = false;
    }
  }

  onDeleteWorkshop(workshop: Workshop): void {
    if (
      confirm(
        `Are you sure you want to delete "${workshop.name}"?\n\nThis will remove the workshop and all its departments and stations.`
      )
    ) {
      this.workshops.update((w) => w.filter((x) => x.id !== workshop.id));
      this.toastService.success(`Workshop "${workshop.name}" has been deleted`);
    }
  }

  onAddDepartment(workshop: Workshop, _workshopNode: WorkshopNode): void {
    const newDepartment: Department = {
      id: `temp-dept-${Date.now()}`,
      workshopId: workshop.id,
      name: 'New Department',
      code: 'NEW',
      color: '#0063a3',
      status: 'active',
      stationCount: 0,
    };
    this.departments.update((d) => [...d, newDepartment]);
    this.expandedWorkshopIds.update((set) => new Set([...set, workshop.id]));
    setTimeout(() => {
      const workshopNode = this.treeData().find((w) => w.workshop.id === workshop.id);
      const deptNode = workshopNode?.departments.find((d) => d.department.id === newDepartment.id);
      if (deptNode) {
        deptNode.isEditing = true;
        deptNode.isNew = true;
      }
    }, 0);
  }

  onEditDepartment(_department: Department, departmentNode: DepartmentNode): void {
    departmentNode.isEditing = true;
  }

  onSaveDepartment(departmentNode: DepartmentNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Department name cannot be empty');
      return;
    }
    departmentNode.department.name = newName.trim();
    departmentNode.isEditing = false;
    if (departmentNode.isNew) departmentNode.isNew = false;
  }

  onDepartmentColorClick(departmentNode: DepartmentNode): void {
    const colorPicker = document.getElementById(`color-picker-${departmentNode.department.id}`) as HTMLInputElement;
    if (colorPicker) colorPicker.click();
  }

  onDepartmentColorChange(departmentNode: DepartmentNode, event: Event): void {
    const input = event.target as HTMLInputElement;
    departmentNode.department.color = input.value;
    this.departments.update((d) =>
      d.map((x) => (x.id === departmentNode.department.id ? { ...x, color: input.value } : x))
    );
  }

  onCancelDepartment(departmentNode: DepartmentNode): void {
    if (departmentNode.isNew) {
      this.departments.update((d) => d.filter((x) => x.id !== departmentNode.department.id));
    } else {
      departmentNode.isEditing = false;
    }
  }

  onDeleteDepartment(department: Department): void {
    if (
      confirm(
        `Are you sure you want to delete "${department.name}"?\n\nThis will remove the department and all its stations.`
      )
    ) {
      this.departments.update((d) => d.filter((x) => x.id !== department.id));
      this.toastService.success(`Department "${department.name}" has been deleted`);
    }
  }

  onAddStation(department: Department, _departmentNode: DepartmentNode): void {
    const newStation: Station = {
      id: `temp-station-${Date.now()}`,
      departmentId: department.id,
      workshopId: department.workshopId,
      name: 'New Station',
      code: 'NEW',
      status: 'operational',
      currentUtilization: 0,
      equipmentCount: 0,
    };
    this.stations.update((s) => [...s, newStation]);
    this.expandedWorkshopIds.update((set) => new Set([...set, department.workshopId]));
    this.expandedDepartmentIds.update((set) => new Set([...set, department.id]));
    setTimeout(() => {
      const workshopNode = this.treeData().find((w) => w.workshop.id === department.workshopId);
      const deptNode = workshopNode?.departments.find((d) => d.department.id === department.id);
      const stationNode = deptNode?.stations.find((s) => s.station.id === newStation.id);
      if (stationNode) {
        stationNode.isEditing = true;
        stationNode.isNew = true;
      }
    }, 0);
  }

  onEditStation(_station: Station, stationNode: StationNode): void {
    stationNode.isEditing = true;
  }

  onSaveStation(stationNode: StationNode, newName: string): void {
    if (!newName.trim()) {
      this.toastService.error('Station name cannot be empty');
      return;
    }
    stationNode.station.name = newName.trim();
    stationNode.isEditing = false;
    if (stationNode.isNew) stationNode.isNew = false;
  }

  onCancelStation(stationNode: StationNode): void {
    if (stationNode.isNew) {
      this.stations.update((s) => s.filter((x) => x.id !== stationNode.station.id));
    } else {
      stationNode.isEditing = false;
    }
  }

  onDeleteStation(station: Station): void {
    if (confirm(`Are you sure you want to delete "${station.name}"?`)) {
      this.stations.update((s) => s.filter((x) => x.id !== station.id));
      this.toastService.success(`Station "${station.name}" has been deleted`);
    }
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'active':
      case 'operational':
        return 'success';
      case 'maintenance':
      case 'under_maintenance':
        return 'warning';
      case 'inactive':
      case 'down':
      case 'planning':
      default:
        return 'secondary';
    }
  }

  getStatusText(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }
}
