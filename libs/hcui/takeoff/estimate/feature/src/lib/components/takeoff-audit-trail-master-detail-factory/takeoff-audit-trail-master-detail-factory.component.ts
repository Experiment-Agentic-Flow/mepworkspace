import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'mep-takeoff-audit-trail-master-detail-factory', 
  templateUrl: './takeoff-audit-trail-master-detail-factory.component.html',
  styleUrl: './takeoff-audit-trail-master-detail-factory.component.scss',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailMasterDetailFactoryComponent {

  @Input() rowData;
 
}