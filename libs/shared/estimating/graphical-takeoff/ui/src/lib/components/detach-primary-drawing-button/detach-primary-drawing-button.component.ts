import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';
import { PrimaryDrawingButtonStateService } from '../../application-services/state.service';


@Component({
  selector: 'mep-detach-primary-drawing-button',
  templateUrl: './detach-primary-drawing-button.component.html',
  styleUrls: ['./detach-primary-drawing-button.component.scss'],
})
export class DetachPrimaryDrawingButtonComponent implements OnInit {
  @Input() activeDrawing: Drawing;
  @Input() allowDetachPrimaryDrawing: boolean = false;
  @ViewChild('detachButton', { static: true }) detachButton: ElementRef<HTMLAnchorElement>;

  @Output() primaryDrawingDetached = new EventEmitter<void>();
  @Output() primaryDrawingCombined = new EventEmitter<void>();

  isPrimaryDrawingWindowDetachable$ = this.stateService.isPrimaryDrawingWindowDetachable$;
  isPrimaryDrawingWindowDetached$: Observable<boolean>;
  private isPrimaryDrawingWindowDetached: boolean;


  constructor(
    public stateService: PrimaryDrawingButtonStateService,
    private router: Router,
    private detachedWindowService: DetachedWindowService,
  ) {
    this.isPrimaryDrawingWindowDetached$ = this.detachedWindowService.isPrimaryDrawingWindowDetached$;
  }

  ngOnInit(): void {
    this.detachedWindowService.isPrimaryDrawingWindowDetached$.subscribe((isDetached) => {
      this.isPrimaryDrawingWindowDetached = isDetached;
    });
  }

  detachPrimaryDrawingWindow() {
    let see = this.detachedWindowService.getIsPrimaryDrawingWindowDetached();
    if (this.isPrimaryDrawingWindowDetached) {
      return;
    }

    const drawingId = this.activeDrawing?.id;
    if (!drawingId) {
      return;
    }
    //this.isPrimaryDrawingWindowDetached = true;
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['primary-drawing'], {
        queryParams: {
          drawingId,
        },
      })
    );
    this.primaryDrawingDetached.emit();
    this.detachedWindowService.setIsPrimaryDrawingWindowDetached(true);

    const detachedWindow = window.open(url, '_blank');
    detachedWindow['stateOptions'] = { activeDrawingId: drawingId, isPrimaryDrawingDetached: true };
  }

  combinePrimaryDrawingWindow() {
    //should also close here the primary drawing detached window
    this.detachedWindowService.setIsPrimaryDrawingWindowDetached(false);
    this.primaryDrawingCombined.emit();
  }
}
