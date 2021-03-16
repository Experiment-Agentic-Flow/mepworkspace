export interface CanvasUser {
    id: string;
    name: string;
    role: string;
    admin: boolean;
}

export default class ActiveUser {
    static user: CanvasUser = {
        id: '',
        name: '',
        role: '',
        admin: false
    };
}
