import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateTrackDto } from './dto/update-track.dto';
import { Track } from './entities/track.entity';
import { tracks, favorites } from '../storage/database';
import { randomUUID } from 'crypto';

@Injectable()
export class TracksService {
  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid track id');
    }
  }

  findAll(): Track[] {
    return tracks;
  }

  findOne(id: string): Track {
    this.validateUuid(id);
    const track = tracks.find((t) => t.id === id);
    if (!track) {
      throw new NotFoundException('Track not found');
    }
    return track;
  }

  create(createTrackDto: CreateTrackDto): Track {
    if (!createTrackDto.name || typeof createTrackDto.duration !== 'number') {
      throw new BadRequestException('Missing required fields');
    }

    const newTrack: Track = {
      id: randomUUID(),
      name: createTrackDto.name,
      artistId: createTrackDto.artistId ?? null,
      albumId: createTrackDto.albumId ?? null,
      duration: createTrackDto.duration,
    };

    tracks.push(newTrack);
    return newTrack;
  }

  update(id: string, updateTrackDto: UpdateTrackDto): Track {
    this.validateUuid(id);
    const track = tracks.find((t) => t.id === id);
    if (!track) {
      throw new NotFoundException('Track not found');
    }

    const name = updateTrackDto.name;
    const duration = updateTrackDto.duration;
    const artistId = updateTrackDto.artistId;
    const albumId = updateTrackDto.albumId;

    if (
      (name !== undefined && typeof name !== 'string') ||
      (duration !== undefined && typeof duration !== 'number') ||
      (artistId !== undefined &&
        artistId !== null &&
        typeof artistId !== 'string') ||
      (albumId !== undefined && albumId !== null && typeof albumId !== 'string')
    ) {
      throw new BadRequestException('Invalid track data');
    }

    if (updateTrackDto.name !== undefined) track.name = updateTrackDto.name;
    if (updateTrackDto.duration !== undefined)
      track.duration = updateTrackDto.duration;
    if (updateTrackDto.artistId !== undefined)
      track.artistId = updateTrackDto.artistId;
    if (updateTrackDto.albumId !== undefined)
      track.albumId = updateTrackDto.albumId;

    return track;
  }

  remove(id: string): void {
    this.validateUuid(id);
    const index = tracks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new NotFoundException('Track not found');
    }
    tracks.splice(index, 1);
    favorites.tracks = favorites.tracks.filter((trackId) => trackId !== id);
  }
}
