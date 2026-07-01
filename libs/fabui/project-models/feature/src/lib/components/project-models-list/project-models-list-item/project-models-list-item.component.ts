import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ModusWcButton, ModusWcIcon, ModusWcDropdownMenu, ModusWcMenuItem } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-project-models-list-item',
  standalone: true,
  imports: [ModusWcButton, ModusWcIcon, ModusWcDropdownMenu, ModusWcMenuItem, FabuiLayoutComponent, RouterLink],
  templateUrl: './project-models-list-item.component.html',
  styleUrls: ['./project-models-list-item.component.scss'],
})
export class ProjectModelsListItemComponent {

  readonly projectId = input<string | null>(null);
  readonly model = input<IModel>();

  readonly configActions = input<{id: string, display: boolean, menuItems?: {id: string, display: boolean}[]}[]>([]);

  readonly selected = output<IModel | null>();

  constructor() {}

}
