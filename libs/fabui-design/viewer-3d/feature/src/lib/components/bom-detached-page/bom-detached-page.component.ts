import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';

@Component({
  selector: 'fabui-bom-detached-page',
  standalone: true,
  imports: [CommonModule, BomPanelComponent],
  templateUrl: './bom-detached-page.component.html',
  styleUrls: ['./bom-detached-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomDetachedPageComponent {
  private route = inject(ActivatedRoute);

  /** Mirrors `?fabricationBom=` from the opener URL (see `buildDetachedWindowConfig`). */
  readonly detachedFabricationQuery = toSignal(
    this.route.queryParamMap.pipe(
      map((m) => {
        const v = m.get('fabricationBom');
        if (v === '1' || v === '0') return v;
        return undefined;
      }),
    ),
    { initialValue: undefined },
  );
}
