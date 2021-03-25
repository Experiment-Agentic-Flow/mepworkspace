export class Estimate {
  id: string;
  name: string;
  createdDate: Date;
  modifiedDate: Date;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  deletedDate: Date;
  measurementSystem: number;
  version: number;
  laborUnits: 'Trimble Labour' | 'PHCC Labor' | 'MCAA Labor';
}