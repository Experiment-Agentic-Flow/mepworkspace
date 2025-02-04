import { Component, Input, OnChanges } from '@angular/core';

@Component({
  selector: 'mep-takeoff-audit-trail-master-detail-factory', 
  templateUrl: './takeoff-audit-trail-master-detail-factory.component.html',
  styleUrl: './takeoff-audit-trail-master-detail-factory.component.scss', 
})
export class TakeoffAuditTrailMasterDetailFactoryComponent {

  @Input() rowData;
 
}