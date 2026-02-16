import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateObjectDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    title?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    description?: string;
}
