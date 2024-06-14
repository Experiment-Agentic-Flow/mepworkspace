import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  effect,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { Observable, Subject, of } from 'rxjs';
import { Router, UrlSegmentGroup } from '@angular/router';

@Component({
  selector: 'manage-typicals',
  templateUrl: './manage-typicals.component.html',
  styleUrl: './manage-typicals.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    DxTooltipModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ManageTypicalsComponent implements OnInit, OnDestroy, OnChanges {
  TYPICALS_OUTLET_NAME = 'typicals';

  private readonly unsubscribe$ = new Subject<void>();

  @Input() isEditTypicals: boolean;
  @Output() closeManageTypicalsPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() typicalsAdded: EventEmitter<any> = new EventEmitter();
  @Output() typicalsEdited: EventEmitter<any> = new EventEmitter();

  isPopUpVisible: boolean;
  isOnSubmit = false;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  isDisabledSaveButton = false;

  constructor(private router: Router) {
    this.isPopUpVisible = this.router.getCurrentNavigation()?.extras?.state?.isPopUpVisible ?? true;
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = of(false);
  }

  ngOnChanges(): void {
    this.isDisabledSaveButton = false;
    if (this.isEditTypicals) {
      this.isDisabledSaveButton = true;
    }
  }

  closePopUp() {
    this.isPopUpVisible = false;
    this.closeManageTypicalsPopUp.emit(false);
    this.closeOutlet(this.TYPICALS_OUTLET_NAME);
  }

  private closeOutlet(outletName: string): Promise<boolean> {
    const currentUrlTree = this.router.parseUrl(this.router.routerState.snapshot.url);
    const newRootSegment = this.recursivelyClearOutlet(currentUrlTree.root, outletName);
    currentUrlTree.root = newRootSegment;
    return this.router.navigateByUrl(currentUrlTree);
  }

  private recursivelyClearOutlet(root: UrlSegmentGroup, outletName: string): UrlSegmentGroup {
    const newChildren = {};
    for (const [childOutlet, child] of Object.entries(root.children)) {
      if (childOutlet !== outletName) {
        const newChild = this.recursivelyClearOutlet(child, outletName);
        newChildren[childOutlet] = newChild;
      }
    }
    return new UrlSegmentGroup(root.segments, newChildren);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onPopupHiding() {
    this.closePopUp();
    this.errorKey = null;
  }
}
