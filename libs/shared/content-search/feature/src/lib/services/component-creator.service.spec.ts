import { TestBed } from "@angular/core/testing";
import { ComponentCreatorService } from "./component-creator.service";
import { ComponentRegistrationService } from "./component-registration.service";
import { ComponentFactoryResolver, ComponentRef, Component } from "@angular/core";
import { SearchBarComponent } from "@hcworkspace/shared/content-search/ui";

@Component({selector: 'mep-mock-component', template: '',})
export class MockComponent { }

describe('ComponentCreatorService', () => {
    beforeEach(() => {
        const factoryResolverStub = {};
        const registrationServiceStub = {};
        TestBed.configureTestingModule({
            providers: [
                ComponentCreatorService,
                { provide: ComponentRegistrationService, useFactory: () => registrationServiceStub },
                { provide: ComponentFactoryResolver, useFactory: () => factoryResolverStub }
            ]
        });
    });

    it('should be created', () => {
        const subject = TestBed.get(ComponentCreatorService);
        expect(subject).toBeTruthy();
    });

    it('should clear the view host before loading a new component instance', () => {
        const registrationService = TestBed.get(ComponentRegistrationService) as ComponentRegistrationService;
        registrationService.getRegisteredComponent = () => <any>MockComponent;

        const componentFactoryResolver = TestBed.get(ComponentFactoryResolver) as ComponentFactoryResolver;
        componentFactoryResolver.resolveComponentFactory = () => (<any>{});
        
        const contentHostStub = {
            viewContainerRef: {
                clear: jasmine.createSpy('clear'),
                createComponent: () => ({ instance: {} })
            }
        }

        const subject = TestBed.get(ComponentCreatorService) as ComponentCreatorService;

        subject.loadComponent(contentHostStub, '1', 'component-key')

        expect(contentHostStub.viewContainerRef.clear).toHaveBeenCalled();
    });

    it('should return the component instance that was created within the view host', () => {
        const mockcomponentFactory = {};
        const componentFactoryResolver = TestBed.get(ComponentFactoryResolver) as ComponentFactoryResolver;
        componentFactoryResolver.resolveComponentFactory = jasmine.createSpy('').withArgs(MockComponent).and.returnValue(mockcomponentFactory);
        const mockComponentInstance = {};
        const contentHostStub = {
            viewContainerRef: {
                clear() { },
                createComponent: jasmine.createSpy('createComponent').withArgs(mockcomponentFactory).and.returnValue({ instance: mockComponentInstance })
            }
        }

        const registrationService = TestBed.get(ComponentRegistrationService) as ComponentRegistrationService;
        registrationService.getRegisteredComponent = jasmine.createSpy('getRegisteredComponent').withArgs('1', 'component-key').and.returnValue(MockComponent);

        const subject = TestBed.get(ComponentCreatorService) as ComponentCreatorService;

        const emits = [];
        subject.loadComponent(contentHostStub, '1', 'component-key').subscribe(instance => emits.push(instance));

        expect(emits[0]).toBe(mockComponentInstance);
    });
});
