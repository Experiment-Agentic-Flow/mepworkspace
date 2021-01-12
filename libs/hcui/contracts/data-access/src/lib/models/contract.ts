import { Status } from './status';

export interface Contract {
  id: string;
  name: string;
  description: string;
  creationDate: Date;
  status: Status;
}
