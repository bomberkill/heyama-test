import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
});

export enum MediaType {
    IMAGE = 'image',
    VIDEO = 'video',
    AUDIO = 'audio',
    DOCUMENT = 'document',
}

export interface ObjectDto {
    _id: string;
    title: string;
    description: string;
    mediaUrl: string;
    mediaType: MediaType;
    mimeType: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateObjectData {
    title: string;
    description: string;
    uri: string;
    type: string;
    name: string;
}

export interface UpdateObjectData {
    title?: string;
    description?: string;
    uri?: string;
    type?: string;
    name?: string;
}

export interface GetObjectsResponse {
    objects: ObjectDto[];
    total: number;
}

/**
 * Create a new object
 */
export async function createObject(data: CreateObjectData): Promise<ObjectDto> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);

    // @ts-ignore - React Native FormData handles this differently
    formData.append('media', {
        uri: data.uri,
        type: data.type,
        name: data.name,
    });

    const response = await api.post<ObjectDto>('/objects', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Get all objects with optional search and pagination
 */
export async function getObjects(
    search?: string,
    page = 1,
    limit = 20,
): Promise<GetObjectsResponse> {
    const params: any = { page, limit };
    if (search) params.search = search;

    const response = await api.get<GetObjectsResponse>('/objects', { params });
    return response.data;
}

/**
 * Get a single object by ID
 */
export async function getObject(id: string): Promise<ObjectDto> {
    const response = await api.get<ObjectDto>(`/objects/${id}`);
    return response.data;
}

/**
 * Update an object
 */
export async function updateObject(
    id: string,
    data: UpdateObjectData,
): Promise<ObjectDto> {
    const formData = new FormData();

    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);

    if (data.uri && data.type && data.name) {
        // @ts-ignore - React Native FormData
        formData.append('media', {
            uri: data.uri,
            type: data.type,
            name: data.name,
        });
    }

    const response = await api.patch<ObjectDto>(`/objects/${id}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Delete an object
 */
export async function deleteObject(id: string): Promise<void> {
    await api.delete(`/objects/${id}`);
}
