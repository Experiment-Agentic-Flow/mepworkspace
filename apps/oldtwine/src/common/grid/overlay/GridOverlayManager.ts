import { Injectable } from "@angular/core"
import { GridOverlayComponent } from "./GridOverlayComponent"

// NOTE: (ED - 110117) This was intended to provide access to a grid overlay
// from locations that can't simply add an element to the template that contains
// the grid overlay.  This isn't needed yet, but might be in the future.
/**
 * Provides a service which allows access to a named grid overlay.
 */
@Injectable({ providedIn: "root" })
export class GridOverlayManager {

    private _overlaysByName = new Map<string, GridOverlayComponent>();

    registerOverlay(name: string, overlay: GridOverlayComponent) {

        if (this._overlaysByName.has(name))
            throw `Grid overlay with name ${name} already exists.`

        this._overlaysByName.set(name, overlay);
    }

    getOverlay(name: string): GridOverlayComponent | undefined {
        return this._overlaysByName.get(name);
    }
}