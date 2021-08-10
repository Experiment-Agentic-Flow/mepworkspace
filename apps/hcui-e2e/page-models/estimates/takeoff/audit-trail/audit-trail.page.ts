import { browser, by, element } from 'protractor';
import { EventHandler } from '../../../../common/handlers/event-handler';
import { CommonGridsPage } from '../../../common/common-grids.page';
import {
AuditTrailGridCommonColumns,
AuditTrailGridSwissColumns,
AuditTrailGridUKColumns,
AuditTrailGridUSElectricalColumns,
AuditTrailGridUSMechanicalColumns,
} from './audit-trail-grid.columns';

export class AuditTrailGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}

export class AuditTrailPage {
  get grid(): AuditTrailGrid {
    return new AuditTrailGrid('auditTrailGrid', AuditTrailGridCommonColumns);
  }

  get gridSwiss(): AuditTrailGrid {
    return new AuditTrailGrid('auditTrailGrid', AuditTrailGridSwissColumns);
  }

  get gridUK(): AuditTrailGrid {
    return new AuditTrailGrid('auditTrailGrid', AuditTrailGridUKColumns);
  }

  get gridUSElectrical(): AuditTrailGrid {
    return new AuditTrailGrid('auditTrailGrid', AuditTrailGridUSElectricalColumns);
  }

  get gridUSMechanical(): AuditTrailGrid {
    return new AuditTrailGrid('auditTrailGrid', AuditTrailGridUSMechanicalColumns);
  }

  auditTrailGrid = element(by.id('auditTrailGrid'));
  deleteButton = element(by.id('delete-selected-row'));

  async deleteItem(rowNumber: number): Promise<void> {
    await browser.sleep(1500);
    await this.grid.clickGridCell(rowNumber, AuditTrailGridUSElectricalColumns.ItemDescription);
    await new EventHandler().Click(this.deleteButton);
    await browser.sleep(5000);
  }
}
