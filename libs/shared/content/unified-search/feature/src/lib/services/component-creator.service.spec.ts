import { TestBed } from '@angular/core/testing';
import { ComponentCreatorService } from './component-creator.service';
import { ComponentRegistryService } from './component-registry.service';
import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-mock-component',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MockComponent {}

describe('ComponentCreatorService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const registrationServiceStub = {};
    TestBed.configureTestingModule({
      providers: [
        ComponentCreatorService,
        { provide: ComponentRegistryService, useFactory: () => registrationServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ComponentCreatorService);
    expect(subject).toBeTruthy();
  });

  it('should clear the view host before loading a new component instance', () => {
    const registrationService = TestBed.inject(ComponentRegistryService) as ComponentRegistryService;
    registrationService.getComponentRegistration = () => <any>MockComponent;

    const contentHostStub = {
      viewContainerRef: {
        clear: jest.fn().mockName('clear'),
        createComponent: () => ({ instance: {} }),
      },
    };

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    subject.loadComponent(contentHostStub, '1', 'component-key');

    expect(contentHostStub.viewContainerRef.clear).toHaveBeenCalled();
  });

  it('should return the component instance that was created within the view host', () => {
    const mockComponentInstance = {};
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jest.fn().mockName('createComponent').mockReturnValue({ instance: mockComponentInstance }),
      },
    };

    const registrationService = TestBed.inject(ComponentRegistryService) as ComponentRegistryService;
    registrationService.getComponentRegistration = jest
      .fn()
      .mockName('getComponentRegistration')
      .mockImplementation((parentId, componentKey) => {
        if (parentId === '1' && componentKey === 'component-key') {
          return { component: MockComponent };
        }
      });

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    const emits = [];
    subject.loadComponent(contentHostStub, '1', 'component-key').subscribe((instance) => emits.push(instance));

    expect(emits[0]).toBe(mockComponentInstance);
  });

  it('should set the components configuration', () => {
    const registrationService = TestBed.inject(ComponentRegistryService) as ComponentRegistryService;
    registrationService.getComponentRegistration = jest
      .fn()
      .mockName('getComponentRegistration')
      .mockImplementation((parentId, componentKey) => {
        if (parentId === '1' && componentKey === 'component-key') {
          return { component: MockComponent, componentConfig: {} };
        }
      });

    const mockComponentInstance = {};
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jest.fn().mockName('createComponent').mockReturnValue({ instance: mockComponentInstance }),
      },
    };

    const subject = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;

    const emits = [];
    subject.loadComponent(contentHostStub, '1', 'component-key').subscribe((instance) => emits.push(instance));

    expect(emits[0].config).toBeDefined();
  });

  it('should mark the the component for change detection when an input property is changed', () => {
    const registrationService = TestBed.inject(ComponentRegistryService) as ComponentRegistryService;
    registrationService.getComponentRegistration = jest
      .fn()
      .mockName('getComponentRegistration')
      .mockImplementation((parentId, componentKey) => {
        if (parentId === '1' && componentKey === 'component-key') {
          return { component: MockComponent, componentConfig: {} };
        }
      });

    const componentInstance = { property: undefined };
    const componentRef = {
      instance: componentInstance,
      changeDetectorRef: { markForCheck: jest.fn().mockName('markForCheck') },
    };
    const contentHostStub = {
      viewContainerRef: {
        clear() {},
        createComponent: jest.fn().mockName('createComponent').mockReturnValue(componentRef),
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
