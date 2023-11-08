import { Component, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-root-path-selector',
  templateUrl: './root-path-selector.component.html',
  styleUrls: ['./root-path-selector.component.scss'],
  
})
export class RootPathSelectorComponent {
  rootPathValue="";
  @Input() manageMode: boolean;
}
