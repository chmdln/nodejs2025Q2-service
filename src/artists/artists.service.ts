import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';
import { Artist } from './entities/artist.entity';
import { artists, albums, tracks, favorites } from '../storage/database';

@Injectable()
export class ArtistsService {
  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid artist id');
    }
  }

  findAll(): Artist[] {
    return artists;
  }

  findOne(id: string): Artist {
    this.validateUuid(id);
    const artist = artists.find((a) => a.id === id);
    if (!artist) {
      throw new NotFoundException('Artist not found');
    }
    return artist;
  }

  create(createArtistDto: CreateArtistDto): Artist {
    const name = createArtistDto.name;
    const grammy = createArtistDto.grammy;

    if (!name || typeof name !== 'string' || typeof grammy !== 'boolean') {
      throw new BadRequestException('Missing or invalid required fields');
    }

    const artist: Artist = {
      id: randomUUID(),
      name,
      grammy,
    };

    artists.push(artist);
    return artist;
  }

  update(id: string, updateArtistDto: UpdateArtistDto): Artist {
    this.validateUuid(id);

    const artist = artists.find((a) => a.id === id);
    if (!artist) {
      throw new NotFoundException('Artist not found');
    }

    const { name, grammy } = updateArtistDto;
    if (
      (name !== undefined && typeof name !== 'string') ||
      (grammy !== undefined && typeof grammy !== 'boolean')
    ) {
      throw new BadRequestException('Invalid artist data');
    }

    if (name !== undefined) artist.name = name;
    if (grammy !== undefined) artist.grammy = grammy;
    return artist;
  }

  remove(id: string): void {
    this.validateUuid(id);

    const index = artists.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new NotFoundException('Artist not found');
    }

    artists.splice(index, 1);
    favorites.artists = favorites.artists.filter((a) => a !== id);

    albums.forEach((album) => {
      if (album.artistId === id) album.artistId = null;
    });
    tracks.forEach((track) => {
      if (track.artistId === id) track.artistId = null;
    });
  }
}
