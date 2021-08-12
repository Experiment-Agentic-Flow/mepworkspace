export class Menu {
  constructor() {}
  id: string;
  text: string;
  link: string;
  icon: string;
  items: Menu[];
  isSeparator: boolean = false;
}
