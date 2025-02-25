import { Component, OnInit, ViewContainerRef, ComponentFactoryResolver, Input, Type } from "@angular/core";
import { BaseRibbonCommand, EsRibbonCommandTypes } from "../ribbon-commands";
import { RibbonButtonComponent } from "../ribbon-button/ribbon-button.component";
import { RibbonDropDownComponent } from "../ribbon-dropdown/ribbon-dropdown.component";
import { RibbonColorPickerComponent } from "../ribbon-color/ribbon-color.component";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "ribbon-item",
    template: "",
    styleUrls: [],
  standalone: false
})
export class RibbonItemComponent implements OnInit {
    private static cmdCompMap = RibbonItemComponent?.createMap();

    @Input()
    data: BaseRibbonCommand;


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
        return RibbonItemComponent.cmdCompMap.hasOwnProperty(this.data?.type) ? RibbonItemComponent.cmdCompMap[this.data.type] : undefined;
    }

}
