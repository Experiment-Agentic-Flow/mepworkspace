import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { TagStandardsService, TagCategory, TagType } from '@hcworkspace/fabui-design/shared/data-access';

/**
 * Automatic tag badge component
 * Automatically applies the correct styling based on tag category
 * 
 * Usage:
 *   <fabui-tag-badge [name]="tag.name" [category]="tag.category" [color]="tag.color"></fabui-tag-badge>
 */
@Component({
  selector: 'fabui-tag-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent, ModusWcIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tag-badge.component.html',
  styleUrls: ['./tag-badge.component.scss']
})
export class TagBadgeComponent {
  // Input signals
  name = input.required<string>();
  category = input.required<TagCategory>();
  color = input<string>('#6a6e79');
  
  // Expose TagType enum to template
  TagType = TagType;
  
  constructor(private tagStandardsService: TagStandardsService) {}
  
  // Computed: Get tag type from category
  tagType = computed(() => {
    return this.tagStandardsService.getTagTypeFromCategory(this.category());
  });
  
  // Computed: Get Modus color from hex
  modusColor = computed(() => {
    const semanticColor = this.tagStandardsService.getModusColorFromHex(this.color());
    return semanticColor?.modusProp || 'tertiary';
  });
}

