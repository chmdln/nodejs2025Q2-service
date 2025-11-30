import { IsBoolean, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateArtistDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Boolean)
  @IsBoolean()
  grammy: boolean;
}
