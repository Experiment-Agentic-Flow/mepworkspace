import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatToolbar } from "@angular/material/toolbar";
import { RouterModule, ActivatedRoute } from "@angular/router";
import { map } from 'rxjs';
import { TranslocoDirective } from '@jsverse/transloco';


@Component({
  selector: 'ed-bulkedit',
  imports: [CommonModule, MatToolbar, RouterModule, TranslocoDirective],
  templateUrl: './bulkedit.component.html',
  styleUrls: ['./bulkedit.component.scss'],
})
export class BulkEditComponent {}
