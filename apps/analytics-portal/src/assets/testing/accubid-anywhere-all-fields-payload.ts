import { AnywhereUpload } from '../../../src/app/profit-ai/models/anywhere-upload';

const accubidAnywhereAllFieldsPayload: AnywhereUpload = {
  info: {
      general: {
          name: 'Name',
          hash: '#',
          createdBy: 'Created By',
          laborColumn: 'Labor Column',
          laborFactorMethod: 'Labor Factor Method',
          imperialSlashMetric: 'Imperial/Metric',
          takeoffMeasureDevice: 'Takeoff Measure Device',
          status: 'Status',
          industry: 'Industry',
          breakdownCategories: 'Breakdown Categories',
          applyMarkupOnOverhead: 'Apply Markup on Overhead',
          applyOverheadAndMarkupOnTax: 'Apply Overhead and Markup on Tax',
          vendorPricingPrecedence: 'Vendor Pricing Precedence',
          contract: 'Contract'
      },
      datesAndDuration: {
          dueDate: 'Due Date',
          startDate: '5/17/2015',
          endDate: 'End Date',
          duration: 'Duration',
          timeInterval: 'Time Interval',
          calculatedField: 'Calculated Field',
          createDate: 'Create Date'
      }
  },
  designations: [
      {
          name: 'Name',
          costCode8: 'Cost Code 8',
          costCode7: 'Cost Code 7',
          alarm: 'Alarm',
          laborFactorGroup: 'Labor Factor Group',
          componentDollars: 'Component $',
          labor: 'Labor',
          laborEfficiencyFactor: 'Labor Efficiency Factor',
          costCode1: 'Cost Code 1',
          costCode2: 'Cost Code 2',
          website: 'Website',
          costCode3: 'Cost Code 3',
          costCode4: 'Cost Code 4',
          costCode5: 'Cost Code 5',
          costCode6: 'Cost Code 6',
          notes: 'Notes'
      }
  ],
  auditTrail: [
      {
          notes: 'Notes',
          lastResolutionTime: 'Last Resolution Time',
          attributes: 'Attributes',
          lastResolvedBy: 'Last Resolved By',
          description: 'Description',
          takeoffAttributes: 'Takeoff Attributes',
          measure: 'Measure',
          count: 'Count',
          materialDollars: 'Material $',
          laborHours: 'Labor Hours',
          fieldFactor: 'Field Factor',
          type: 'Type',
          source: 'Source',
          modifiedDate: 'Modified Date'
      }
  ],
  extension: [
      {
          attributes: 'Attributes',
          itemDescription: 'Item Description',
          qty: 'Qty',
          shopQty: 'Shop Qty',
          priceU: 'Price U',
          price: 'Price',
          disc: 'Disc.',
          cost: 'Cost',
          vendorPrice: 'Vendor Price',
          costAdjPercent: 'Cost Adj %',
          netCost: 'Net Cost',
          totalMatDollars: 'Total Mat. $',
          matCond: 'Mat. Cond.',
          laborU: 'Labor U',
          fieldLabor: 'Field Labor',
          fieldLaborAdjPercent: 'Field Labor Adj %',
          totalFieldLabor: 'Total Field Labor',
          shopLabor: 'Shop Labor',
          totalShopLabor: 'Total Shop Labor',
          totalLabor: 'Total Labor',
          laborCond: 'Labor Cond.',
          vendor: 'Vendor',
          priceCode: 'Price Code',
          manufacturer: 'Manufacturer',
          catalogNumber: 'Catalog #',
          costCode1: 'Cost Code 1',
          costCode2: 'Cost Code 2',
          costCode3: 'Cost Code 3',
          costCode4: 'Cost Code 4',
          costCode5: 'Cost Code 5',
          costCode6: 'Cost Code 6',
          costCode7: 'Cost Code 7',
          costCode8: 'Cost Code 8'
      }
  ],
  fieldLabor: [
      {
          description: 'Description',
          hours: 'Hours',
          fullCost: 'Full Cost',
          extendedCost: 'Extended Cost'
      }
  ],
  shopLabor: [
      {
          description: 'Description',
          hours: 'Hours',
          fullCost: 'Full Cost',
          extendedCost: 'Extended Cost'
      }
  ],
  incidentalLabor: [
      {
          description: 'Description',
          hours: 'Hours',
          fullCost: 'Full Cost',
          extendedCost: 'Extended Cost'
      }
  ],
  laborFactoring: [
      {
          description: 'Description',
          hours: 'Hours',
          fullCost: 'Full Cost',
          extendedCost: 'Extended Cost'
      }
  ],
  laborEscalation: [
      {
          escalationPeriod: 'Escalation Period',
          description: 'Description',
          percentOfContract: '% of Contract',
          hours: 'Hours',
          escalationPercent: 'Escalation %',
          escalationDollars: 'Escalation $',
          financingPercent: 'Financing %',
          total: 'Total'
      }
  ],
  indirectLabor: [
      {
          description: 'Description',
          hours: 'Hours',
          fullCost: 'Full Cost',
          extendedCost: 'Extended Cost'
      }
  ],
  equipment: [
      {
          description: 'Description',
          totalCost: 'Total Cost',
          taxPercent: 'Tax %',
          overheadPercent: 'Overhead %',
          markupPercent: 'Markup %'
      }
  ],
  generalExpenses: [
      {
          description: 'Description',
          totalCost: 'Total Cost',
          taxPercent: 'Tax %',
          overheadPercent: 'Overhead %',
          markupPercent: 'Markup %'
      }
  ],
  subcontracts: [
      {
          description: 'Description',
          netCost: 'Net Cost',
          taxPercent: 'Tax %',
          overheadPercent: 'Overhead %',
          markupPercent: 'Markup %'
      }
  ],
  designationQuotes: [
      {
          folderPath: 'Folder Path',
          totalExtendedCost: 'Total Extended Cost',
          taxPercent: 'Tax %',
          overheadPercent: 'Overhead %',
          markupPercent: 'Markup %'
      }
  ],
  quotes: [
      {
          description: 'Description',
          netCost: 'Net Cost',
          taxPercent: 'Tax %',
          overheadPercent: 'Overhead %',
          markupPercent: 'Markup %'
      }
  ],
  finalPrice: [
      {
          description: 'Net Cost',
          modifiedPercent: 'Modified %',
          modifiedDollars: '1234'
      },
      {
          description: 'Labor Total',
          modifiedPercent: 'Modified %',
          modifiedDollars: '1234'
      },
      {
          description: 'Material Total',
          modifiedPercent: 'Modified %',
          modifiedDollars: '1234'
      },
      {
          description: 'Final Price',
          modifiedPercent: 'Modified %',
          modifiedDollars: '1234'
      }
  ],
  keyIndicators: [
      {
          description: 'Description',
          value: 'Value'
      }
  ],
  bidBreakdown: [
      {
          system: 'System',
          totalMat: 'Total Mat.',
          fieldLaborHrs: 'Field Labor Hrs',
          fieldLaborDollars: 'Field Labor $',
          shopLaborHrs: 'Shop Labor Hrs',
          shopLaborDollars: 'Shop Labor $',
          incLaborHrs: 'Inc. Labor Hrs',
          incLaborDollars: 'Inc. Labor $',
          laborFactHrs: 'Labor Fact. Hrs',
          laborFactDollars: 'Labor Fact. $',
          laborEscDollars: 'Labor Esc. $',
          indLaborHrs: 'Ind. Labor Hrs',
          indLaborDollars: 'Ind. Labor $',
          totalHrs: 'Total Hrs',
          totalLaborDollars: 'Total Labor $',
          subcontracts: 'Subcontracts',
          equipment: 'Equipment',
          genExp: 'Gen. Exp.',
          quotes: 'Quotes',
          overhead: 'Overhead',
          markup: 'Markup',
          definedAdj: 'Defined Adj.',
          roundingAdj: 'Rounding Adj.',
          totalDollars: 'Total $',
          unit: 'Unit',
          totalMatSlashUnit: 'Total Mat./Unit',
          totalLaborSlashUnit: 'Total Labor/Unit',
          totalDollarsSlashUnit: 'Total $/Unit'
      }
  ]
};

export default accubidAnywhereAllFieldsPayload;
