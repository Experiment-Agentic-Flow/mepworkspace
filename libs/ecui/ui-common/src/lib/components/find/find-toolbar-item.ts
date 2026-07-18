export class FindToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = '';
  constructor(
    public id: string,
    public icon: string,
    public cmdName: string,
    public isSvgIcon = false
  ) {}
}
