import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ObjectsService } from './objects.service';
import { ObjectsGateway } from './objects.gateway';
import { CreateObjectDto } from './dto/create-object.dto';

@Controller('objects')
export class ObjectsController {
    constructor(
        private readonly objectsService: ObjectsService,
        private readonly objectsGateway: ObjectsGateway,
    ) { }

    /**
     * POST /objects
     * Create a new object with image upload
     */
    @Post()
    @UseInterceptors(FileInterceptor('image'))
    async create(
        @Body() createObjectDto: CreateObjectDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException('Image file is required');
        }

        const object = await this.objectsService.create(createObjectDto, file);

        // Emit real-time event
        this.objectsGateway.emitObjectCreated(object);

        return object;
    }

    /**
     * GET /objects
     * Get all objects
     */
    @Get()
    async findAll() {
        return this.objectsService.findAll();
    }

    /**
     * GET /objects/:id
     * Get single object by ID
     */
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.objectsService.findOne(id);
    }

    /**
     * DELETE /objects/:id
     * Delete object by ID
     */
    @Delete(':id')
    async remove(@Param('id') id: string) {
        const object = await this.objectsService.remove(id);

        // Emit real-time event
        this.objectsGateway.emitObjectDeleted(id);

        return { message: 'Object deleted successfully', object };
    }
}
