import { Injectable, EventEmitter, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Location } from "@angular/common";
import { Observable } from "rxjs";
import { AreaAndSetNames } from "./AreaAndSetNames";
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ProjectDto } from "../dto/Project"
import { ProjectFolderTypes } from "../dto/ProjectFolderTypes"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class ProjectServiceClient extends EntityServiceClient<ProjectDto> {
    _projects: ProjectDto[] = [];
    // Undefined upon deletion
    myProject?: ProjectDto;

    busy = false;
    projectsLoaded = new EventEmitter();
    foundPersonal = new EventEmitter<number>();

    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.projectSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
        // AppComponent will get projects w/ others and call setProjects
        this.busy = true;
    }

    cacheProject(project: ProjectDto) {
        // project can't be personal
        this._projects.push(project);
    }

    getFromCache(id: number) {
        if (this.myProject && this.myProject.id == id)
            return this.myProject;
        return this._projects.firstOrDefault(i => i.id == id);
    }

    projectDeleted(project: ProjectDto) {
        if (!project.isPersonal)
            this._projects.findAndRemove(es => es.id === project.id);
        else
            this.myProject = undefined;
    }

    setProjectsAndNames(data: ProjectDto[]) {
        this._projects = data;

        //Since MyProject has to appears first in the list, used splice to display MyProject at the first position
        for (let i = 0; i < this._projects.length; i++) {
            // Don't use My Project since the name is localized, but use the only isPersonal
            if (this._projects[i].isPersonal) {
                this.myProject = this._projects[i];
                this._projects.splice(i, 1);
                break;
            }
        }

        // Signal at last
        this.busy = false;
        this.projectsLoaded.next();
    }

    create(formData: FormData): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/create`;
        return this.postRequest(requestTarget, formData);
    }

    checkPersonal(): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/checkpersonal`;
        return this.getRequest(requestTarget);
    }

    setPersonal(project: ProjectDto) {
        // project must be personal
        this.myProject = project;
    }

    createFolder(id: number, name: string, parentId: string): Observable<any> {
        const formData = new FormData();
        formData.append("name", name);
        formData.append("parentId", parentId);

        const requestTarget = `${this.baseRequestUri}/${id}/createfolder`;
        return this.postRequest(requestTarget, formData);
    }

    deleteFolder(id: number, folderId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/deletefolder?folderId=${folderId}`;
        return this.deleteRequest<any>(requestTarget);
    }

    getFolderItems(id: number, folderId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/folderitems?folderId=${folderId}`;
        return this.getRequest<any>(requestTarget);
    }

    // Get place suggestions
    getPlaces(input: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/places?input=${input}`;
        return this.getRequest(requestTarget);
    }

    getDetails(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/details`;
        return this.getRequest(requestTarget);
    }

    getFiles(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/files`;
        return this.getRequest(requestTarget);
    }

    uploadFile(id: number, formData: FormData): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/file`;
        return this.postRequest(requestTarget, formData);
    }

    deleteFile(id: number, fileId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/file?fileId=${fileId}`;
        return this.deleteRequest(requestTarget);
    }

    getStaticUrl(id: number, fileId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/staticurl?fileId=${fileId}`;
        return this.getRequest(requestTarget);
    }

    selectLogo(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/selectlogo`;
        return this.getRequest(requestTarget);
    }

    selectImage(id: number, fileId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/selectimage?fileId=${fileId}`;
        return this.getRequest(requestTarget);
    }

    getThumbnail(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/thumbnail`;
        return this.getRequest(requestTarget);
    }

    // Estimates
    getByIdWithEstimates(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/withestimates`;
        return this.getRequest(requestTarget);
    }

    // Role and members/groups
    getRole(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/role`;
        return this.getRequest<any>(requestTarget);
    }

    getMembersGroups(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/members`;
        return this.getRequest<any>(requestTarget);
    }

    inviteMember(id: number, email: string, role: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/invitemember?email=${email}&role=${role}`;
        return this.getRequest<any>(requestTarget);
    }

    removeMember(id: number, userId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/removemember?userId=${userId}`;
        return this.getRequest<any>(requestTarget);
    }

    changeMemberRole(id: number, userId: string, newRole: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/changememberrole?userId=${userId}&newRole=${newRole}`;
        return this.getRequest<any>(requestTarget);
    }

    getGroupMembers(id: number, groupId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/getgroupmembers?groupId=${groupId}`;
        return this.getRequest<any>(requestTarget);
    }

    changeGroupMember(id: number, groupId: string, userId: string, add: boolean): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/changegroupmember?groupId=${groupId}&userId=${userId}&add=${add}`;
        return this.getRequest(requestTarget);
    }

    removeGroup(id: number, groupId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/removegroup?groupId=${groupId}`;
        return this.getRequest(requestTarget);
    }

    createGroup(id: number, name: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/creategroup?name=${name}`;
        return this.getRequest(requestTarget);
    }

    getRecents(): Observable<any> {
        const requestTarget = `common/users/me/recentcontent`;
        return this.getRequest(requestTarget);
    }

    updateItemDesc(id: number, connectId: string, desc: string, type: ProjectFolderTypes): Observable<any> {
        const formData = new FormData();
        formData.append("connectId", connectId);
        formData.append("desc", desc);
        formData.append("type", type.toString());

        const requestTarget = `${this.baseRequestUri}/${id}/updateitemdesc`;
        return this.postRequest(requestTarget, formData);
    }

    updateItemName(id: number, connectId: string, name: string): Observable<any> {
        const formData = new FormData();
        formData.append("connectId", connectId);
        formData.append("name", name);

        const requestTarget = `${this.baseRequestUri}/${id}/updateitemname`;
        return this.postRequest(requestTarget, formData);
    }

    // Experiment only
    getDeleted(): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/deleted`;
        return this.getRequest(requestTarget);
    }

    search(id: number, input: any): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/search`;
        return this.postRequest(requestTarget, input);
    }
}
