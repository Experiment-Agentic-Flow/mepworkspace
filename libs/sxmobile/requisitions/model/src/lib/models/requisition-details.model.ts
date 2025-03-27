export interface RequisitionItemDetails {
  id: string;
  quantity?: number;
  quantityUom?: string;
  manufacturerName?: string;
  manufacturerCatalogCode?: string;
  description?: string;
  comment?: string;
  thumbnail?: string;
  image?: string;
  costCode?: string;
}

export interface RequisitionDetails {
  id: string;
  status: string;
  requisitionName: string;
  createdAt: string;
  items: RequisitionItemDetails[];
  projectName?: string;
  needByDate?: string;
  comment?: string;
  formattedAddress?: string;
}
