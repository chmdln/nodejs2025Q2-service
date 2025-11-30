import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { Album } from './entities/album.entity';
import { albums, tracks, favorites } from '../storage/database';

@Injectable()
export class AlbumsService {
  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id))
      throw new BadRequestException('Invalid album id');
  }

  findAll(): Album[] {
    return albums;
  }

  findOne(id: string): Album {
    this.validateUuid(id);
    const album = albums.find((album) => album.id === id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }
    return album;
  }

  create(createAlbumDto: CreateAlbumDto): Album {
    const { name, year, artistId } = createAlbumDto;

    if (!name || typeof name !== 'string' || typeof year !== 'number') {
      throw new BadRequestException('Missing or invalid required fields');
    }

    const newAlbum: Album = {
      id: crypto.randomUUID(),
      name,
      year,
      artistId: artistId ?? null,
    };

    albums.push(newAlbum);
    return newAlbum;
  }

  update(id: string, updateAlbumDto: UpdateAlbumDto): Album {
    this.validateUuid(id);

    const album = albums.find((a) => a.id === id);
    if (!album) {
      throw new NotFoundException('Album not found');
    }

    const { name, year, artistId } = updateAlbumDto;
    if (name !== undefined && typeof name !== 'string') {
      throw new BadRequestException('Invalid name');
    }
    if (year !== undefined && typeof year !== 'number') {
      throw new BadRequestException('Invalid year');
    }
    if (
      artistId !== undefined &&
      typeof artistId !== 'string' &&
      artistId !== null
    ) {
      throw new BadRequestException('Invalid artistId');
    }

    Object.assign(album, updateAlbumDto);
    return album;
  }

  remove(id: string): void {
    this.validateUuid(id);

    const index = albums.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new NotFoundException('Album not found');
    }

    albums.splice(index, 1);

    favorites.albums = favorites.albums.filter((albumId) => albumId !== id);

    tracks.forEach((track) => {
      if (track.albumId === id) {
        track.albumId = null;
      }
    });
  }
}
