
export interface TokenConfig {
    accessToken: string,
    refreshToken?: string, //(optional)
    expiresIn?: number, //(optional)
}

export interface ExplorerConfig {
    projectId: string,
    folderId?: string, //(optional)
}
