import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'
import { randomUUID } from 'crypto';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';
import { Artist } from './entities/artist.entity';


@Injectable()
export class ArtistsService {
  constructor(
      @InjectRepository(Artist)
      private readonly artistsRepository: Repository<Artist>,
    ) {}

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid artist id');
    }
  }

  async findAll(): Promise<Artist[]> {
    const artists = await this.artistsRepository.find();
    return artists;
  }

  async findOne(id: string): Promise<Artist> {
    this.validateUuid(id);
    const artist = await this.artistsRepository.findOne({ where: { id } });
    if (!artist) {
      throw new NotFoundException('Artist not found');
    }
    return artist;
  }

  async create(createArtistDto: CreateArtistDto): Promise<Artist> {
    const { name, grammy } = createArtistDto; 
    
    if (!name || typeof name !== 'string' || typeof grammy !== 'boolean') {
      throw new BadRequestException('Missing or invalid required fields');
    }

    const newArtist = this.artistsRepository.create({
      name,
      grammy,
    });

    await this.artistsRepository.save(newArtist);
    return newArtist;
  }

  async update(id: string, updateArtistDto: UpdateArtistDto): Promise<Artist> {
    this.validateUuid(id);

    const artist = await this.artistsRepository.findOne({ where: { id } });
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
    await this.artistsRepository.save(artist);
    return artist;
  }

  async remove(id: string): Promise<void> {
    this.validateUuid(id);

    const artist = await this.artistsRepository.findOne({ where: { id } });
    if (!artist) {
      throw new NotFoundException('Artist not found');
    }

    await this.artistsRepository.delete(id);

    // albums.forEach((album) => {
    //   if (album.artistId === id) album.artistId = null;
    // });
    // tracks.forEach((track) => {
    //   if (track.artistId === id) track.artistId = null;
    // });
  }
}
