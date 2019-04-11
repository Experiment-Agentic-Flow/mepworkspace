import { InjectionToken } from "@angular/core";
import "common/extensions/ObjectExtensions";

// ReSharper disable once InconsistentNaming
export const SVG_ICON_COLLECTION_TOKEN = new InjectionToken<SvgIconCollection>("svg_collection");

/**
 * A base class representing a collection of SVGs.
 *
 * Inheritors should choose a unique name, be marked as Injectable
 * and register as a provider using the SVG_ICON_COLLECTION_TOKEN + multi:true.
 */
export abstract class SvgIconCollection {

    abstract get name(): string;

    /**
     * Gets the svg as safe html by name.
     * @param {string} name - The name of the svg to get.
     */
    getIcon(name: string): string {

        let svg = this.getSvg(name.toLowerCase());
        if (svg == undefined)
            svg = `<span>Icon with name ${name} not found in collection ${this.name}.</span>`;

        return Object.throwIfUndefined(svg); 
    }

    /**
     * Gets the svg string by name.
     * @param {string} name - The name of the svg to get.  This will always be lowercase.
     */
    protected abstract getSvg(name: string): string | undefined;
}