import { Component } from '@angular/core';
import { setAddFittingModeAction } from '../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';

@Component({
  selector: 'hcworkspace-root-path-selector',
  templateUrl: './root-path-selector.component.html',
  styleUrls: ['./root-path-selector.component.scss'],
})
export class RootPathSelectorComponent {
  rootPathValue="";
 
}
