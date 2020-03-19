import { Component, Type, OnDestroy, AfterViewInit, ComponentRef, ViewChild, ComponentFactoryResolver, ChangeDetectorRef, ViewContainerRef } from '@angular/core';
import { Subject } from 'rxjs';
import { InsertionDirective } from '../directives/insertion.directive';
import { ModalRef } from '../references/modal.reference';

@Component({
  selector: 'mep-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements AfterViewInit, OnDestroy {

  private readonly _onClose = new Subject<any>();

  public componentRef: ComponentRef<any>;
  public childComponentType: Type<any>;
  public onClose = this._onClose.asObservable();

  @ViewChild('modalInsertion', {static: true, read: ViewContainerRef}) insertionPoint;

  constructor(private componentFactoryResolver: ComponentFactoryResolver,
    private changeDetector: ChangeDetectorRef,
    private modalRef: ModalRef) {}

  ngAfterViewInit() {
    this.loadChildComponent(this.childComponentType);
    this.changeDetector.detectChanges();
  }

  ngOnDestroy() {
    if(this.componentRef)
      this.componentRef.destroy();
  }

  loadChildComponent(componentType: Type<any>) {
    let componentFactory = 
      this.componentFactoryResolver.resolveComponentFactory(componentType);
    
    let viewContainerRef = this.insertionPoint;
    viewContainerRef.clear();

    this.componentRef = viewContainerRef.createComponent(componentFactory);
  }

  onOverlayClicked(event: MouseEvent) {
    this.modalRef.close();
  }

  onModalClicked(event: MouseEvent) {
    event.stopPropagation();
  }

  close() {
    this._onClose.next();
  }

}
