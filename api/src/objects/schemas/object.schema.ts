import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ObjectDocument = ObjectEntity & Document;

@Schema({ timestamps: true })
export class ObjectEntity {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    mediaUrl: string;

    @Prop({ required: true, enum: ['image', 'video', 'audio', 'document'] })
    mediaType: string;

    @Prop({ required: true })
    mimeType: string;

    @Prop()
    createdAt: Date;

    @Prop()
    updatedAt: Date;
}

export const ObjectSchema = SchemaFactory.createForClass(ObjectEntity);
