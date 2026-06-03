// if a component gets loaded as a modal dialog via modalAdapter, it should support init()
export interface ModalAdapterComponent {
  init: (data: any) => void;
}
