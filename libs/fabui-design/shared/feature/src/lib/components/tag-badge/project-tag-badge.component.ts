import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TagBadgeComponent } from './tag-badge.component';
import { TagCategory } from '@hcworkspace/fabui-design/shared/data-access';

/**
 * Project Tag Badge Component
 * Automatically displays project tags (strings) with correct styling
 * Defaults to Custom category for string tags without category info
 * 
 * Usage:
 *   <fabui-project-tag-badge [tag]="tagName"></fabui-project-tag-badge>
 *   @for (tag of projectTags(); track tag) {
 *     <fabui-project-tag-badge [tag]="tag"></fabui-project-tag-badge>
 *   }
 */
@Component({
  selector: 'fabui-project-tag-badge',
  standalone: true,
  imports: [CommonModule, TagBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fabui-tag-badge 
      [name]="tag()" 
      [category]="TagCategory.Custom"
      color="#6a6e79">
    </fabui-tag-badge>
  `,
  styles: [`:host { display: inline-flex; }`]
})
export class ProjectTagBadgeComponent {
  tag = input.required<string>();
  
  // Expose TagCategory to template
  TagCategory = TagCategory;
}

