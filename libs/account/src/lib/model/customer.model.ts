import {UserView} from './user.model' 

export class Customer {
    id: string;
    name: string;
    users: UserView[];
    adminUsers: UserView[];
}

