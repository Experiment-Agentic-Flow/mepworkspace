import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcMenu, ModusWcMenuItem } from '@trimble-oss/moduswebcomponents-angular';

export type ProjectEditorTabId = 'basics' | 'siteAddress' | 'integrations' | 'tags';

export interface ProjectEditorTab {
  id: ProjectEditorTabId;
  labelKey: string;
}

@Component({
  selector: 'fabui-project-editor-menu',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcMenu, ModusWcMenuItem],
  templateUrl: './project-editor-menu.component.html',
  styleUrls: ['./project-editor-menu.component.scss'],
})
export class ProjectEditorMenuComponent {
  readonly tabs = input.required<ProjectEditorTab[]>();
  readonly activeTab = input.required<ProjectEditorTabId>();
  readonly tabChange = output<ProjectEditorTabId>();

  selectTab(tabId: ProjectEditorTabId): void {
    if (tabId === this.activeTab()) {
      return;
    }
    this.tabChange.emit(tabId);
  }
}
