/**
 * Shared TypeScript types for Heyama Object Management System
 */

/**
 * Object entity stored in MongoDB
 */
export interface ObjectEntity {
    _id: string;
    title: string;
    description: string;
    imageUrl: string;
    createdAt: Date;
}

/**
 * DTO for creating a new object
 */
export interface CreateObjectDto {
    title: string;
    description: string;
    // image file is sent as multipart/form-data, not in JSON
}

/**
 * DTO for object response (API → Client)
 */
export interface ObjectDto {
    _id: string;
    title: string;
    description: string;
    imageUrl: string;
    createdAt: string; // ISO date string
}

/**
 * Socket.IO event types for type-safe real-time communication
 */
export enum SocketEvent {
    OBJECT_CREATED = 'object:created',
    OBJECT_DELETED = 'object:deleted',
}

/**
 * Payload for object:created event
 */
export interface ObjectCreatedPayload {
    object: ObjectDto;
}

/**
 * Payload for object:deleted event
 */
export interface ObjectDeletedPayload {
    objectId: string;
}
