// Adjust the import path as necessary, user models will be moved/updated
//import { User } from '../../users/data-access/src/lib/+state/users.models';

export interface Employee {
  id: string;
  
  
  //--- one option - full object reference
  //User: User | null; // Reference to User model

  //--- another option - just the foreign key
  userId: string | null; // Foreign key reference to User
  
  
  name: string;
  shoeSize: string;
  
  //... add fields as necessary

}
