import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ObjectEntity, ObjectDocument } from './schemas/object.schema';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class ObjectsService {
    constructor(
        @InjectModel(ObjectEntity.name)
        private objectModel: Model<ObjectDocument>,
    ) {
        // Configure Cloudinary
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });
    }

    /**
     * Detect media type from MIME type
     */
    private getMediaType(mimeType: string): string {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('msword')) {
            return 'document';
        }
        return 'document'; // Default fallback
    }

    /**
     * Upload media to Cloudinary
     */
    async uploadMedia(file: Express.Multer.File): Promise<{ url: string; mimeType: string; mediaType: string }> {
        return new Promise((resolve, reject) => {
            const mediaType = this.getMediaType(file.mimetype);

            // Set resource_type based on media type
            let resourceType: 'image' | 'video' | 'raw' = 'image';
            if (mediaType === 'video') resourceType = 'video';
            if (mediaType === 'audio' || mediaType === 'document') resourceType = 'raw';

            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'heyama-objects',
                    resource_type: resourceType,
                },
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new Error('Upload failed: no result from Cloudinary'));
                    resolve({
                        url: result.secure_url,
                        mimeType: file.mimetype,
                        mediaType,
                    });
                },
            );

            uploadStream.end(file.buffer);
        });
    }

    /**
     * Delete media from Cloudinary
     */
    async deleteMedia(mediaUrl: string, mediaType: string): Promise<void> {
        try {
            // Extract public_id from Cloudinary URL
            const parts = mediaUrl.split('/');
            const filename = parts[parts.length - 1];
            const publicId = `heyama-objects/${filename.split('.')[0]}`;

            // Set resource_type based on media type
            let resourceType: 'image' | 'video' | 'raw' = 'image';
            if (mediaType === 'video') resourceType = 'video';
            if (mediaType === 'audio' || mediaType === 'document') resourceType = 'raw';

            await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
        } catch (error) {
            console.error('Error deleting media from Cloudinary:', error);
        }
    }

    /**
     * Create a new object
     */
    async create(
        createObjectDto: CreateObjectDto,
        file: Express.Multer.File,
    ): Promise<ObjectDocument> {
        const { url, mimeType, mediaType } = await this.uploadMedia(file);

        const createdObject = new this.objectModel({
            ...createObjectDto,
            mediaUrl: url,
            mediaType,
            mimeType,
        });

        return createdObject.save();
    }

    /**
     * Get all objects with optional search and pagination
     */
    async findAll(search?: string, page = 1, limit = 12): Promise<{ objects: ObjectDocument[]; total: number }> {
        const query: any = {};

        // Add search filter if provided
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (page - 1) * limit;

        const [objects, total] = await Promise.all([
            this.objectModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
            this.objectModel.countDocuments(query).exec(),
        ]);

        // Backward compatibility: migrate old objects with imageUrl to new schema
        const migratedObjects = objects.map((obj: any) => {
            const objData = obj.toObject ? obj.toObject() : obj;

            // If object has imageUrl but not mediaUrl, migrate it
            if (objData.imageUrl && !objData.mediaUrl) {
                objData.mediaUrl = objData.imageUrl;
                objData.mediaType = objData.mediaType || 'image';
                objData.mimeType = objData.mimeType || 'image/jpeg';
            }

            // Ensure mediaType exists (default to image for old objects)
            if (!objData.mediaType) {
                objData.mediaType = 'image';
                objData.mimeType = 'image/jpeg';
            }

            return objData;
        });

        return { objects: migratedObjects as any, total };
    }

    /**
     * Get single object by ID
     */
    async findOne(id: string): Promise<ObjectDocument> {
        const object: any = await this.objectModel.findById(id).exec();

        if (!object) {
            throw new NotFoundException(`Object with ID ${id} not found`);
        }

        // Backward compatibility: migrate old object with imageUrl
        const objData = object.toObject ? object.toObject() : object;

        if (objData.imageUrl && !objData.mediaUrl) {
            objData.mediaUrl = objData.imageUrl;
            objData.mediaType = objData.mediaType || 'image';
            objData.mimeType = objData.mimeType || 'image/jpeg';
        }

        if (!objData.mediaType) {
            objData.mediaType = 'image';
            objData.mimeType = 'image/jpeg';
        }

        // Update the object in memory (not persisted to DB)
        Object.assign(object, objData);

        return object;
    }

    /**
     * Update object by ID
     */
    async update(
        id: string,
        updateObjectDto: UpdateObjectDto,
        file?: Express.Multer.File,
    ): Promise<ObjectDocument> {
        const object = await this.findOne(id);

        // Update text fields
        if (updateObjectDto.title) object.title = updateObjectDto.title;
        if (updateObjectDto.description) object.description = updateObjectDto.description;

        // Update media if new file provided
        if (file) {
            // Delete old media from Cloudinary
            await this.deleteMedia(object.mediaUrl, object.mediaType);

            // Upload new media
            const { url, mimeType, mediaType } = await this.uploadMedia(file);
            object.mediaUrl = url;
            object.mediaType = mediaType;
            object.mimeType = mimeType;
        }

        return object.save();
    }

    /**
     * Delete object by ID
     */
    async remove(id: string): Promise<ObjectDocument> {
        const object = await this.findOne(id);

        // Delete media from Cloudinary
        await this.deleteMedia(object.mediaUrl, object.mediaType);

        // Delete from MongoDB
        await this.objectModel.findByIdAndDelete(id).exec();

        return object;
    }
}
