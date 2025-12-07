import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { Album } from './entities/album.entity';
import { Track } from '../tracks/entities/track.entity';  


@Injectable()
export class AlbumsService {
  constructor(
    @InjectRepository(Album)
    private readonly albumsRepository: Repository<Album>,

    @InjectRepository(Track)
    private readonly tracksRepository: Repository<Track>,
  ) {}

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id))
      throw new BadRequestException('Invalid album id');
  }

  async findAll(): Promise<Album[]> {
    const albums = await this.albumsRepository.find();
    return albums;
  }

  async findOne(id: string): Promise<Album> {
    this.validateUuid(id);
    const album = await this.albumsRepository.findOne({ where: { id } });
    if (!album) {
      throw new NotFoundException('Album not found');
    }
    return album;
  }

  async create(createAlbumDto: CreateAlbumDto): Promise<Album> {
    const { name, year, artistId } = createAlbumDto;

    if (!name || typeof name !== 'string' || typeof year !== 'number') {
      throw new BadRequestException('Missing or invalid required fields');
    }

    const newAlbum = this.albumsRepository.create({
      name,
      year,
      artistId: artistId ?? null,
    });

    await this.albumsRepository.save(newAlbum);
    return newAlbum;
  }

  async update(id: string, updateAlbumDto: UpdateAlbumDto): Promise<Album> {
    this.validateUuid(id);

    const album = await this.albumsRepository.findOne({ where: { id } });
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
    await this.albumsRepository.save(album);
    return album;
  }

  async remove(id: string): Promise<void> {
    this.validateUuid(id);

    const album = await this.albumsRepository.findOne({ where: { id } });
    if (!album) {
      throw new NotFoundException('Album not found');
    }

    // favorites.albums = favorites.albums.filter((albumId) => albumId !== id);
    await this.albumsRepository.delete(id);
  }
}
