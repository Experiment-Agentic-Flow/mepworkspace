import { TestBed } from '@angular/core/testing';
import { ComponentCreatorService } from './component-creator.service';
import { ComponentRegistrationService } from './component-registration.service';
import { ComponentFactoryResolver, Component } from '@angular/core';

@Component({ selector: 'mep-mock-component', template: '' })
export class MockComponent {}

describe('ComponentCreatorService', () => {
  beforeEach(() => {
    const factoryResolverStub = {};
    const registrationServiceStub = {};
    TestBed.configureTestingModule({
      providers: [
        ComponentCreatorService,
        { provide: ComponentRegistrationService, useFactory: () => registrationServiceStub },
        { provide: ComponentFactoryResolver, useFactory: () => factoryResolverStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ComponentCreatorService);
    expect(subject).toBeTruthy();
  });

  it('should clear the view host before loading a new component instance', () => {
    const registrationService = TestBed.inject(ComponentRegistrationService) as ComponentRegistrationService;
    registrationService.getComponentRegistration = () => <any>MockComponent;

    const componentFactoryResolver = TestBed.inject(ComponentFactoryResolver) as ComponentFactoryResolver;
    componentFactoryResolver.resolveComponentFactory = () => <any>{};

    const contentHostStub = {
      viewContainerRef: {
        clear: jasmine.createSpy('clear'),
        createComponent: () => ({ instance: {} }),
      },
    };

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    subject.loadComponent(contentHostStub, '1', 'component-key');

    expect(contentHostStub.viewContainerRef.clear).toHaveBeenCalled();
  });

  it('should return the component instance that was created within the view host', () => {
    const mockComponentFactory = {};
    const componentFactoryResolver = TestBed.inject(ComponentFactoryResolver) as ComponentFactoryResolver;
    componentFactoryResolver.resolveComponentFactory = jasmine
      .createSpy('resolveComponentFactory')
      .withArgs(MockComponent)
      .and.returnValue(mockComponentFactory);

    const mockComponentInstance = {};
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jasmine
          .createSpy('createComponent')
          .withArgs(mockComponentFactory)
          .and.returnValue({ instance: mockComponentInstance }),
      },
    };

    const registrationService = TestBed.inject(ComponentRegistrationService) as ComponentRegistrationService;
    registrationService.getComponentRegistration = jasmine
      .createSpy('getComponentRegistration')
      .withArgs('1', 'component-key')
      .and.returnValue({ component: MockComponent });

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    const emits = [];
    subject.loadComponent(contentHostStub, '1', 'component-key').subscribe((instance) => emits.push(instance));

    expect(emits[0]).toBe(mockComponentInstance);
  });

  it('should set the components configuration', () => {
    const registrationService = TestBed.inject(ComponentRegistrationService) as ComponentRegistrationService;
    registrationService.getComponentRegistration = jasmine
      .createSpy('getComponentRegistration')
      .withArgs('1', 'component-key')
      .and.returnValue({ component: MockComponent, componentConfig: {} });

    const componentFactoryResolver = TestBed.inject(ComponentFactoryResolver) as ComponentFactoryResolver;
    componentFactoryResolver.resolveComponentFactory = () => <any>{};

    const mockComponentInstance = {};
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jasmine.createSpy('createComponent').and.returnValue({ instance: mockComponentInstance }),
      },
    };

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    const emits = [];
    subject.loadComponent(contentHostStub, '1', 'component-key').subscribe((instance) => emits.push(instance));

    expect(emits[0].config).toBeDefined();
  });

  it('should mark the the component for change detection when an input property is changed', () => {
    const registrationService = TestBed.inject(ComponentRegistrationService) as ComponentRegistrationService;
    registrationService.getComponentRegistration = jasmine
      .createSpy('getComponentRegistration')
      .withArgs('1', 'component-key')
      .and.returnValue({ component: MockComponent, componentConfig: {} });

    const componentFactoryResolver = TestBed.inject(ComponentFactoryResolver) as ComponentFactoryResolver;
    componentFactoryResolver.resolveComponentFactory = () => <any>{};

    const componentInstance = { property: undefined };
    const componentRef = {
      instance: componentInstance,
      changeDetectorRef: { markForCheck: jasmine.createSpy('markForCheck') },
    };
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jasmine.createSpy('createComponent').and.returnValue(componentRef),
      },
    };

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    let loadedComponent;
    subject.loadComponent(contentHostStub, '1', 'component-key').subscribe((instance) => (loadedComponent = instance));
    loadedComponent.property = 'updated-value';

    expect(componentRef.changeDetectorRef.markForCheck).toHaveBeenCalled();
    expect(loadedComponent.property).toEqual('updated-value');
  });
});
