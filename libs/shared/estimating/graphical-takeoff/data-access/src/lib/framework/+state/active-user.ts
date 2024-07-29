export interface CanvasUser {
  id: string;
  name: string;
}

export default class ActiveUser {
  static user: CanvasUser = {
    id: '',
    name: '',
  };
}
