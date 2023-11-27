import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Store } from '@ngrx/store';
import { Observable, Subscription, of } from 'rxjs';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { selectRootPath } from '../../+state/tool-belt.selector';
import { RootpathService } from 'libs/sysque/toolbelt/utils/src/lib/rootpath.service';

@Component({
  selector: 'hcworkspace-root-path-selector',
  templateUrl: './root-path-selector.component.html',
  styleUrls: ['./root-path-selector.component.scss'],
})
export class RootPathSelectorComponent implements OnInit, OnDestroy {
  rootPathValue = '';
  isRootPathValueSubscription: Subscription;
  rootPath$: Observable<string>;
  @Input() manageMode: boolean;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  constructor(
    public messageHandler: DotNetRequestMessageService,
    private cdr: ChangeDetectorRef,
    private store: Store<ToolBeltState>,
    private rootPathService: RootpathService
  ) { }

  ngOnDestroy(): void {
    if (this.isRootPathValueSubscription) {
      this.isRootPathValueSubscription.unsubscribe();
    }
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnInit(): void {
    this.rootPath$ = this.store.select(selectRootPath);
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  private handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'rootPath') {
      this.rootPath$ = of(event.newValue);
    }
  }

  getRootPath(e: any) {
    const response = this.messageHandler.sendRequest('SelectRootPath');
    if (response != null) {
      this.rootPath$ = of(response);
      this.rootPathService.setRootPathChange(response);
      this.cdr.detectChanges();
    }
  }

  onValueChanged($event: any) {
    this.valueChanged.emit($event);
  }
}
