import { Guid } from "guid-typescript";

export class UniqueId {

    public getId(pseudo: boolean = false): string {
        let id = pseudo ? "@" : "";

        const guid = Guid.create();

        // TODO: convert this to BASE-64 or BASE-58 or whatever
        id += guid.toString();
    
        return id;
    }
}