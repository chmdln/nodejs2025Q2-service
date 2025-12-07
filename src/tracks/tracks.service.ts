import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateTrackDto } from './dto/update-track.dto';
import { Track } from './entities/track.entity';
// import { tracks, favorites } from '../storage/database';
// import { randomUUID } from 'crypto';

@Injectable()
export class TracksService {
  constructor(
      @InjectRepository(Track)
      private readonly tracksRepository: Repository<Track>,
  ) {}

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid track id');
    }
  }

  async findAll(): Promise<Track[]> {
    const tracks = await this.tracksRepository.find();
    return tracks
  }

  async findOne(id: string): Promise<Track> {
    this.validateUuid(id);
    const track = await this.tracksRepository.findOne({ where: { id } });
    if (!track) {
      throw new NotFoundException('Track not found');
    }
    return track;
  }

  async create(createTrackDto: CreateTrackDto): Promise<Track> {
    if (!createTrackDto.name || typeof createTrackDto.duration !== 'number') {
      throw new BadRequestException('Missing required fields');
    }
    const newTrack = this.tracksRepository.create({
      name: createTrackDto.name,
      artistId: createTrackDto.artistId ?? null,
      albumId: createTrackDto.albumId ?? null,
      duration: createTrackDto.duration,
    });

    await this.tracksRepository.save(newTrack);
    return newTrack;
  }

  async update(id: string, updateTrackDto: UpdateTrackDto): Promise<Track>{
    this.validateUuid(id);
    const track = await this.tracksRepository.findOne({ where: { id } });
    if (!track) {
      throw new NotFoundException('Track not found');
    }

    const { name, duration, artistId, albumId } = updateTrackDto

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

    if (name !== undefined) track.name = name;
    if (duration !== undefined) track.duration = duration;
    if (artistId !== undefined) track.artistId = artistId;
    if (albumId !== undefined) track.albumId = albumId;

    await this.tracksRepository.save(track); 
    return track;
  }

  async remove(id: string): Promise<void> {
    this.validateUuid(id);
    const track = await this.tracksRepository.findOne({ where: { id } });
    if (!track) {
      throw new NotFoundException('Track not found');
    }
    await this.tracksRepository.delete(id);
  }
}
