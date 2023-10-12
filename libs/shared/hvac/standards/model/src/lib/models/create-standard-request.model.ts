export interface CreateStandardRequest {
  name: string;
  shopId: string;
  // requierd to duplicate shop standards in a project 
  standardId?: string;
  //requierd for project standards 
  projectId?: string;
}
