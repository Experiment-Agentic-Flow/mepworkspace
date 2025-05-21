import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AltchaVerificationService } from '../../services/altcha-verification/altcha-verification.service';
import { AltchaState, AltchaStatusConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-altcha-status',
  templateUrl: './altcha-status.component.html',
  styleUrls: ['./altcha-status.component.scss'],
  standalone: false,
})
export class AltchaStatusComponent implements OnInit, OnDestroy {
  @Input() altchaStatusConfig: AltchaStatusConfig;
  @Output() showAltchaStatusChange: EventEmitter<boolean> = new EventEmitter<boolean>();
  private readonly unsubscribe$ = new Subject<void>();
  status: string;
  altchaStatuses = AltchaState;

  constructor(private altchaVerificationService: AltchaVerificationService) {}

  ngOnInit(): void {
    this.altchaVerificationService.status.pipe(takeUntil(this.unsubscribe$)).subscribe((status) => {
      this.status = status;

      if (status !== AltchaState.VERIFYING) {
        setTimeout(() => {
          this.altchaVerificationService.setAltchaStatusVisibility(false, null)
        }, 2000);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
