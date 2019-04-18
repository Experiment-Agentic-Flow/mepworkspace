import { Component, OnInit, ViewContainerRef, ComponentFactoryResolver, Input, Type } from "@angular/core";
import { BaseRibbonCommand, EsRibbonCommandTypes } from "./RibbonCommands"
import { RibbonButtonComponent } from "./RibbonButtonComponent"
import { RibbonDropDownComponent } from "./RibbonDropDownComponent"
import { RibbonColorPickerComponent } from "./RibbonColorComponent"

@Component({
    selector: "ribbon-item",
    template: "",
    styleUrls: [
        "../../../../common/styles/menu.css"
    ],
})
export class RibbonItemComponent implements OnInit {
    @Input()
    data: BaseRibbonCommand;

    constructor(
        private viewContainerRef: ViewContainerRef,
        private componentFactoryResolver: ComponentFactoryResolver
    ) {
    }

    ngOnInit() {
        const component = Object.throwIfUndefined(this.getComponent());
        const componentFactory = this.componentFactoryResolver.resolveComponentFactory(component);
        const componentRef = this.viewContainerRef.createComponent(componentFactory);
        componentRef.instance.command = this.data;
    }
    
    private getComponent(): Type<any> | undefined {
        return RibbonItemComponent.cmdCompMap.hasOwnProperty(this.data.type) ? RibbonItemComponent.cmdCompMap[this.data.type] : undefined;
    }

    private static cmdCompMap = RibbonItemComponent.createMap();

    private static createMap(): any
    {
        const map = {};
        map[EsRibbonCommandTypes.Button] = RibbonButtonComponent;
        map[EsRibbonCommandTypes.Dropdown] = RibbonDropDownComponent;
        map[EsRibbonCommandTypes.ColorPicker] = RibbonColorPickerComponent;
        return map;
    }

    // For dynamic modules to map command to component
    static register(typeName: string, componentType: Type<any>) {
        if (!RibbonItemComponent.cmdCompMap.hasOwnProperty(typeName))
            RibbonItemComponent.cmdCompMap[typeName] = componentType;
    }
}