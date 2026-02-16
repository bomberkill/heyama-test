export enum MediaType {
    IMAGE = 'image',
    VIDEO = 'video',
    AUDIO = 'audio',
    DOCUMENT = 'document',
}

export interface ObjectEntity {
    _id: string;
    title: string;
    description: string;
    mediaUrl: string;
    mediaType: MediaType;
    mimeType: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateObjectDto {
    title: string;
    description: string;
}

export interface UpdateObjectDto {
    title?: string;
    description?: string;
}

export interface ObjectDto {
    _id: string;
    title: string;
    description: string;
    mediaUrl: string;
    mediaType: MediaType;
    mimeType: string;
    createdAt: Date;
    updatedAt: Date;
}

export enum SocketEvent {
    OBJECT_CREATED = 'object:created',
    OBJECT_UPDATED = 'object:updated',
    OBJECT_DELETED = 'object:deleted',
}

export interface SocketObjectCreatedPayload {
    object: ObjectDto;
}

export interface SocketObjectUpdatedPayload {
    object: ObjectDto;
}

export interface SocketObjectDeletedPayload {
    objectId: string;
}
