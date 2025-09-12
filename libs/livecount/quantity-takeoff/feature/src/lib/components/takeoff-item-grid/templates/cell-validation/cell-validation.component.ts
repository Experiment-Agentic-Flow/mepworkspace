import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { RestoreTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-cell-validation',
  templateUrl: './cell-validation.component.html',
  styleUrls: ['./cell-validation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CellValidationComponent extends BaseCellTemplateComponent implements OnInit {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;
  show3DView = false;
  
  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {
    super();
    
    // Subscribe to 3D view state from the facade
    this.quantityTakeoffManagerFacade.show3DView$.pipe(
      takeUntilDestroyed()
    ).subscribe(show3DView => {
      this.show3DView = show3DView;
    });
  }

  ngOnInit(): void {
    // Component initialization logic
  }
  
    // Debug helper to log the cell object from the template
    logCell(cell: any): void {
      console.log('Cell data:', cell);
    }
  
  onRestoreClick(cellData: any) {
    let fieldName = cellData.column.name;
    const revertRequest: RestoreTakeoffQuantity = {
      id: cellData.data.id,
      fieldName: fieldName,
      updatedQtyValue: cellData.data[fieldName].originalValue,
    };
    this.quantityTakeoffManagerFacade.restoreQuantity(revertRequest);
  }
}
