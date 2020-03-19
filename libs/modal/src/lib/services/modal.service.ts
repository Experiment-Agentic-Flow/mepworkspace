import {
  Injectable,
  ComponentFactoryResolver,
  ApplicationRef,
  Injector,
  EmbeddedViewRef,
  ComponentRef,
  Type,
} from '@angular/core'
import { ModalModule } from '../modal.module'
import { ModalComponent } from '../modal/modal.component'
import { ModalConfig } from '../models/modal.model';
import { ModalInjector } from '../injectors/modal.injector';
import { ModalRef } from '../references/modal.reference';

@Injectable({
  providedIn: ModalModule,
})
export class ModalService {
  modalComponentRef: ComponentRef<ModalComponent>;

  constructor(
    private componentFactoryResolver: ComponentFactoryResolver,
    private appRef: ApplicationRef,
    private injector: Injector
  ) {}

  private appendModalComponentToBody(config: ModalConfig) {
    const map = new WeakMap();
    map.set(ModalConfig, config);

    const modalRef = new ModalRef();
    map.set(ModalRef, modalRef);

    const subscription = modalRef.afterClosed.subscribe(() => {
      this.removeModalComponentFromBody();
      subscription.unsubscribe();
    });

    const componentFactory = 
      this.componentFactoryResolver.resolveComponentFactory(ModalComponent);
    const componentRef = componentFactory.create(
      new ModalInjector(this.injector, map)
    );
    this.appRef.attachView(componentRef.hostView);

    const domElement = 
      (componentRef.hostView as EmbeddedViewRef<any>).rootNodes[0] as HTMLElement;
    document.body.appendChild(domElement);

    this.modalComponentRef = componentRef;

    this.modalComponentRef.instance.onClose.subscribe(() => {
      this.removeModalComponentFromBody();
    });

    return modalRef;
  }

  private removeModalComponentFromBody() {
    this.appRef.detachView(this.modalComponentRef.hostView);
    this.modalComponentRef.destroy();
  }

  public open(componentType: Type<any>, data: ModalConfig) {
    const modalRef = this.appendModalComponentToBody(data);

    this.modalComponentRef.instance.childComponentType = componentType;

    return modalRef;
  }
}