import { CommonModule } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcMenu, ModusWcMenuItem } from '@trimble-oss/moduswebcomponents-angular';
import { ModusWcAccordion, ModusWcCollapse } from '@trimble-oss/moduswebcomponents-angular';

export type ProjectEditorTabId = 'basics' | 'siteAddress' | 'integrations' | 'tags'; //| 'notifications';
export type ProjectEditorTabGroupId = 'projectDetails' | 'advanced';

export interface ProjectEditorTab {
  id: ProjectEditorTabId;
  groupId: ProjectEditorTabGroupId;
  labelKey: string;
}

@Component({
  selector: 'fabui-project-editor-menu',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcMenu, ModusWcMenuItem, ModusWcAccordion, ModusWcCollapse],
  templateUrl: './project-editor-menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-editor-menu.component.scss'],
})
export class ProjectEditorMenuComponent {
  readonly tabs = input.required<ProjectEditorTab[]>();
  readonly activeTab = input.required<ProjectEditorTabId>();
  readonly tabChange = output<ProjectEditorTabId>();

  readonly groups: { id: ProjectEditorTabGroupId; label: string; icon: string }[] = [
    { id: 'projectDetails', label: 'Project Details', icon: 'folder_project' },
    { id: 'advanced', label: 'Advanced', icon: 'settings' },
  ];

  selectTab(tabId: ProjectEditorTabId): void {
    if (tabId === this.activeTab()) {
      return;
    }
    this.tabChange.emit(tabId);
  }

  tabsFor(groupId: ProjectEditorTabGroupId): ProjectEditorTab[] {
    return this.tabs().filter((tab) => tab.groupId === groupId);
  }
}
