import { Component, Input, OnInit } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { InitializeRootPath } from '../../+state/toolbelt.actions';
import { selectRootPath } from '../../+state/tool-belt.selector';

@Component({
  selector: 'hcworkspace-root-path-selector',
  templateUrl: './root-path-selector.component.html',
  styleUrls: ['./root-path-selector.component.scss'],
})
export class RootPathSelectorComponent implements OnInit {
  rootPathValue = '';
  rootPath$: Observable<string>;
  @Input() manageMode: boolean;
  constructor(public messageHandler: DotNetRequestMessageService, private store: Store<ToolBeltState>, ) {
   
  }
  ngOnInit(): void {
   this.rootPath$ = this.store.select(selectRootPath);
    console.log(this.rootPath$);
  }

  getRootPath() {
    console.log("response");
    const response = this.messageHandler.sendRequest('BrowseFolderPath');
    if (response != null) {
      this.rootPath$=response;
      console.log(response);
      console.log("response");
    }
  }
}
