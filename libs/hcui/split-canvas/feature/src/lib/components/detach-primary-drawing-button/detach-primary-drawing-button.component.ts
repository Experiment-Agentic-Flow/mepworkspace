import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { PrimaryDrawingWindowDetachedService } from '../../services/primary-drawing-window-detached.service';
import { Observable } from 'rxjs';
import { PrimaryDrawingButtonStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-detach-primary-drawing-button',
  templateUrl: './detach-primary-drawing-button.component.html',
  styleUrls: ['./detach-primary-drawing-button.component.scss'],
})
export class DetachPrimaryDrawingButtonComponent implements OnInit {
  @Input() activeDrawingId: string;
  @Input() allowDetachPrimaryDrawing: boolean = false;

  @Output() primaryDrawingDetached = new EventEmitter<void>();
  @Output() primaryDrawingCombined = new EventEmitter<void>();

  isPrimaryDrawingWindowDetachable$ = this.stateService.isPrimaryDrawingWindowDetachable$;
  isPrimaryDrawingWindowDetached$: Observable<boolean>;
  private isPrimaryDrawingWindowDetached: boolean;

  constructor(
    public stateService: PrimaryDrawingButtonStateService,
    private router: Router,
    private primaryDrawingWindowDetachedService: PrimaryDrawingWindowDetachedService
  ) {
    this.isPrimaryDrawingWindowDetached$ = this.primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$;
  }

  ngOnInit(): void {
    this.primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$.subscribe((isDetached) => {
      this.isPrimaryDrawingWindowDetached = isDetached;
    });
  }

  detachPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingWindowDetached) {
      return;
    }
    if (!this.activeDrawingId) {
      return;
    }
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['primary-drawing'], {
        queryParams: {
          activeDrawingId: this.activeDrawingId,
        },
      })
    );
    this.primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached(true);
    this.primaryDrawingDetached.emit();

    const detachedWindow = window.open(url, '_blank');
    detachedWindow['stateOptions'] = { activeDrawingId: this.activeDrawingId, isPrimaryDrawingDetached: true };
  }

  combinePrimaryDrawingWindow() {
    //should also close here the primary drawing detached window
    this.primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached(false);
    this.primaryDrawingCombined.emit();
  }
}
