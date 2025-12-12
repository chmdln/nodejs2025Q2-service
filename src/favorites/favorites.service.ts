import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Favorite, FavoritesResponse } from './entities/favorite.entity';
import { Track } from '../tracks/entities/track.entity';
import { Album } from '../albums/entities/album.entity';
import { Artist } from '../artists/entities/artist.entity';


@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoritesRepository: Repository<Favorite>,

    @InjectRepository(Track)
    private readonly tracksRepository: Repository<Track>,

    @InjectRepository(Album)
    private readonly albumsRepository: Repository<Album>,

    @InjectRepository(Artist)
    private readonly artistsRepository: Repository<Artist>,
  ) {}

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid id'); 
    }
  }

  async findAll(): Promise<FavoritesResponse> {
    const favorite = await this.favoritesRepository.findOne({ where: {} });

    if (!favorite) {
      return { artists: [], albums: [], tracks: [] };
    }

    const [artistEntities, albumEntities, trackEntities] = await Promise.all([
      favorite.artists.length
        ? this.artistsRepository.find({ where: { id: In(favorite.artists) } })
        : [],
      favorite.albums.length
        ? this.albumsRepository.find({ where: { id: In(favorite.albums) } })
        : [],
      favorite.tracks.length
        ? this.tracksRepository.find({ where: { id: In(favorite.tracks) } })
        : [],
    ]);

    return {
      artists: artistEntities,
      albums: albumEntities,
      tracks: trackEntities,
    };
  }

  async addTrack(id: string): Promise<{ message: string }> {
    this.validateUuid(id);
    const track = await this.tracksRepository.findOne({ where: { id } });
    if (!track) {
      throw new UnprocessableEntityException('Track does not exist');
    }

    let favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite) {
      favorite = this.favoritesRepository.create({
        artists: [],
        albums: [],
        tracks: [],
      });
    }

    if (!favorite.tracks.includes(id)) {
      favorite.tracks.push(id);
      await this.favoritesRepository.save(favorite);
    }
    return { message: 'Track added to favorites' };
  }

  async deleteTrack(id: string): Promise<void> {
    this.validateUuid(id);

    const favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite || !favorite.tracks.includes(id)) {
      throw new NotFoundException('Track not in favorites');
    }
    favorite.tracks = favorite.tracks.filter((t) => t !== id);
    await this.favoritesRepository.save(favorite);
  }

  async addAlbum(id: string): Promise<{ message: string }> {
    this.validateUuid(id);
    const album = await this.albumsRepository.findOne({ where: { id } });
    if (!album) {
      throw new UnprocessableEntityException('Album does not exist');
    }

    let favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite) {
      favorite = this.favoritesRepository.create({
        artists: [],
        albums: [],
        tracks: [],
      });
    }

    if (!favorite.albums.includes(id)) {
      favorite.albums.push(id);
      await this.favoritesRepository.save(favorite);
    }

    return { message: 'Album added to favorites' };
  }

  async deleteAlbum(id: string): Promise<void> {
    this.validateUuid(id);

    const favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite || !favorite.albums.includes(id)) {
      throw new NotFoundException('Album not in favorites');
    }
    favorite.albums = favorite.albums.filter((a) => a !== id);
    await this.favoritesRepository.save(favorite);
  }


  async addArtist(id: string): Promise<{ message: string }> {
    this.validateUuid(id);

    const artist = await this.artistsRepository.findOne({ where: { id } });
    if (!artist) {
      throw new UnprocessableEntityException('Artist does not exist');
    }

    let favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite) {
      favorite = this.favoritesRepository.create({
        artists: [],
        albums: [],
        tracks: [],
      });
    }
    if (!favorite.artists.includes(id)) {
      favorite.artists.push(id);
      await this.favoritesRepository.save(favorite);
    }
    return { message: 'Artist added to favorites' };
  }

  async deleteArtist(id: string): Promise<void> {
    this.validateUuid(id);
    const favorite = await this.favoritesRepository.findOne({ where: {} });
    if (!favorite || !favorite.artists.includes(id)) {
      throw new NotFoundException('Artist not in favorites');
    }
    favorite.artists = favorite.artists.filter((a) => a !== id);
    await this.favoritesRepository.save(favorite);
  }
}
