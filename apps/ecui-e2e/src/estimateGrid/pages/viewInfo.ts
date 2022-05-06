export interface TakeoffView {
    'UniFormat: UniFormat 3 Code': string;
    Code: string;
    Description: string;
    'Takeoff Quantity': number;
    'Takeoff Unit': string;
    'Labor Productivity': number;
    'Labor Unit Cost': number;
    'Labor Hours': number;
    'Labor Rate': number;
    'Labor Total': number;
    'Subcontractor Productivity': number;
    'Subcontractor Unit Cost': number;
    'Subcontractor Hours': number;
    'Subcontractor Total': number;
    'Material Unit Cost': number;
    'Material Waste': number;
    'Material Unit': string;
    'Material Conversion': number;
    'Material Quantity': number;
    'Material Price': number;
    'Material Total': number;
    'Equipment Productivity': number;
    'Equipment Unit Cost': number;
    'Equipment Hours': number;
    'Equipment Rate': number;
    'Equipment Total': number;
    'Other Unit Cost': number;
    'Other Total': number;
    'Grand Unit Cost': number;
    'Grand Total': number;
  }

export interface AllDetailsView {
  'UniFormat: UniFormat 3 Code': string;
  Code: string;
  Description: string;
  'Takeoff Quantity': number;
  'Takeoff Unit': string;
  'Labor Productivity': number;
  'Labor Unit Cost': number;
  'Labor Hours': number;
  'Labor Rate': number;
  'Labor Total': number;
  'Material Unit Cost': number;
  'Material Unit': string;
  'Material Waste': number;
  'Material Conversion': number;
  'Material Quantity': number;
  'Material Price': number;
  'Material Total': number;
  'Subcontractor Productivity': number;
  'Subcontractor Unit Cost': number;
  'Subcontractor Hours': number;
  'Subcontractor Total': number;
  'Equipment Productivity': number;
  'Equipment Unit Cost': number;
  'Equipment Hours': number;
  'Equipment Rate': number;
  'Equipment Total': number;
  'Other Unit Cost': number;
  'Other Total': number;
  'Grand Unit Cost': number;
  'Grand Total': number;
}

export interface LaborView {
  'UniFormat: UniFormat 3 Code': string;
  Code: string;
  Description: string;
  'Takeoff Quantity': number;
  'Takeoff Unit': string;
  'Labor Productivity': number;
  'Labor Hours': number;
  'Labor Rate': number;
  'Labor Unit Cost': number;
  'Labor Total': number;
}

export interface MaterialView {
  'UniFormat: UniFormat 3 Code': string;
  Code: string;
  Description: string;
  'Takeoff Quantity': number;
  'Takeoff Unit': string;
  'Material Unit Cost': number;
  'Material Waste': number;
  'Material Unit': string;
  'Material Conversion': number;
  'Material Quantity': number;
  'Material Price': number;
  'Material Total': number;
}

export interface EquipmentView {
  'UniFormat: UniFormat 3 Code': string;
  Code: string;
  Description: string;
  'Takeoff Quantity': number;
  'Takeoff Unit': string;
  'Equipment Productivity': number;
  'Equipment Hours': number;
  'Equipment Rate': number;
  'Equipment Unit Cost': number;
  'Equipment Total': number;
}

export interface SubcontractorView {
    'UniFormat: UniFormat 3 Code': string;
    Code: string;
    Description: string;
    'Takeoff Quantity': number;
    'Takeoff Unit': string;
    'Subcontractor Productivity': number;
    'Subcontractor Hours': number;
    'Subcontractor Unit Cost': number;
    'Subcontractor Total': number;
  }

  export interface IncompleteTakeoffView {
    'UniFormat: UniFormat 3 Code': string;
    Code: string;
    Description: string;
    'Takeoff Quantity': number;
    'Takeoff Unit': string;
    'Labor Total': number;
    'Material Total': number;
    'Subcontractor Total': number;
    'Equipment Total': number;
    'Other Total': number;
    'Grand Unit Cost': number;
    'Grand Total': number;
  }

  export interface UnitPricesView {
    'UniFormat: UniFormat 3 Code': string;
    Code: string;
    Description: string;
    'Takeoff Quantity': number;
    'Takeoff Unit': string;
    'Labor Unit Cost': number;
    'Material Unit Cost': number;
    'Subcontractor Unit Cost': number;
    'Equipment Unit Cost': number;
    'Other Unit Cost': number;
    'Grand Unit Cost': number;
    'Grand Total': number;
  }
