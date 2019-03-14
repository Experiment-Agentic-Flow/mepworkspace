// Base class for a user's various settings such as 3D viewer's in a database
// May move it to app level if settings are same across databases
export class BaseSettings {
    // Base implementation to upgrade from possibly previous version
    // Return true for manager to save for structural change
    upgrade(source: object): boolean {
        return false;
    }
}