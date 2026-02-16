import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ObjectEntity, ObjectDocument } from './schemas/object.schema';
import { CreateObjectDto } from './dto/create-object.dto';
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
     * Upload image to Cloudinary
     */
    async uploadImage(file: Express.Multer.File): Promise<string> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { folder: 'heyama-objects' },
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new Error('Upload failed: no result from Cloudinary'));
                    resolve(result.secure_url);
                },
            );

            uploadStream.end(file.buffer);
        });
    }

    /**
     * Delete image from Cloudinary
     */
    async deleteImage(imageUrl: string): Promise<void> {
        try {
            // Extract public_id from Cloudinary URL
            const parts = imageUrl.split('/');
            const filename = parts[parts.length - 1];
            const publicId = `heyama-objects/${filename.split('.')[0]}`;

            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error('Error deleting image from Cloudinary:', error);
        }
    }

    /**
     * Create a new object
     */
    async create(
        createObjectDto: CreateObjectDto,
        file: Express.Multer.File,
    ): Promise<ObjectDocument> {
        const imageUrl = await this.uploadImage(file);

        const createdObject = new this.objectModel({
            ...createObjectDto,
            imageUrl,
        });

        return createdObject.save();
    }

    /**
     * Get all objects
     */
    async findAll(): Promise<ObjectDocument[]> {
        return this.objectModel.find().sort({ createdAt: -1 }).exec();
    }

    /**
     * Get single object by ID
     */
    async findOne(id: string): Promise<ObjectDocument> {
        const object = await this.objectModel.findById(id).exec();

        if (!object) {
            throw new NotFoundException(`Object with ID ${id} not found`);
        }

        return object;
    }

    /**
     * Delete object by ID
     */
    async remove(id: string): Promise<ObjectDocument> {
        const object = await this.findOne(id);

        // Delete image from Cloudinary
        await this.deleteImage(object.imageUrl);

        // Delete from MongoDB
        await this.objectModel.findByIdAndDelete(id).exec();

        return object;
    }
}
