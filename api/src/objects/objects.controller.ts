import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ObjectsService } from './objects.service';
import { ObjectsGateway } from './objects.gateway';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';

@Controller('objects')
export class ObjectsController {
    constructor(
        private readonly objectsService: ObjectsService,
        private readonly objectsGateway: ObjectsGateway,
    ) { }

    /**
     * POST /objects
     * Create a new object with media upload
     */
    @Post()
    @UseInterceptors(FileInterceptor('media'))
    async create(
        @Body() createObjectDto: CreateObjectDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException('Media file is required');
        }

        const object = await this.objectsService.create(createObjectDto, file);

        // Emit real-time event
        this.objectsGateway.emitObjectCreated(object);

        return object;
    }

    /**
     * GET /objects
     * Get all objects with optional search and pagination
     */
    @Get()
    async findAll(
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 12;

        return this.objectsService.findAll(search, pageNum, limitNum);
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
     * PATCH /objects/:id
     * Update object by ID with optional media upload
     */
    @Patch(':id')
    @UseInterceptors(FileInterceptor('media'))
    async update(
        @Param('id') id: string,
        @Body() updateObjectDto: UpdateObjectDto,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        const object = await this.objectsService.update(id, updateObjectDto, file);

        // Emit real-time event
        this.objectsGateway.emitObjectUpdated(object);

        return object;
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
