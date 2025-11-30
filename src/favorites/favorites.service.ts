import { 
  Injectable, 
  BadRequestException, 
  NotFoundException, 
  UnprocessableEntityException 
} from '@nestjs/common';
import { Favorites, FavoritesResponse } from './entities/favorite.entity';
import { artists, albums, tracks, favorites } from '../storage/database';

@Injectable()
export class FavoritesService {

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid id'); // modify message 
    }
  }

  findAll(): FavoritesResponse {
    return {
      artists: artists.filter(a => favorites.artists.includes(a.id)),
      albums: albums.filter(a => favorites.albums.includes(a.id)),
      tracks: tracks.filter(t => favorites.tracks.includes(t.id)),
    };
  }

  addTrack(id: string): { message: string }  {
    this.validateUuid(id);
    const track = tracks.find(t => t.id === id);
    if (!track) {
      throw new UnprocessableEntityException('Track does not exist');
    }

    if (!favorites.tracks.includes(id)) {
      favorites.tracks.push(id);
    }
    return { message: 'Track added to favorites' };
  }

  deleteTrack(id: string): void {
    this.validateUuid(id);
    const index = favorites.tracks.indexOf(id);
    if (index === -1) {
      throw new NotFoundException('Track not in favorites');
    }
    favorites.tracks.splice(index, 1);
  }

  addAlbum(id: string): { message: string } {
    this.validateUuid(id); 
    const album = albums.find(a => a.id === id);
    if (!album) {
      throw new UnprocessableEntityException('Album does not exist'); // ???
    }

    if (!favorites.albums.includes(id)) {
      favorites.albums.push(id);
    }
    return { message: 'Album added to favorites' };
  }

  deleteAlbum(id: string): void {
    this.validateUuid(id);
    const index = favorites.albums.indexOf(id);
    if (index === -1) {
      throw new NotFoundException('Album not in favorites');
    }
    favorites.albums.splice(index, 1);
  }

  addArtist(id: string): { message: string } {
    this.validateUuid(id);
    const artist = artists.find(a => a.id === id);
    if (!artist) {
      throw new UnprocessableEntityException('Artist does not exist');
    }

    if (!favorites.artists.includes(id)) {
      favorites.artists.push(id);
    }
    return { message: 'Artist added to favorites' };
  }

  deleteArtist(id: string): void {
    this.validateUuid(id);
    const index = favorites.artists.indexOf(id);
    if (index === -1) {
      throw new NotFoundException('Artist not in favorites');
    }
    favorites.artists.splice(index, 1);
  }
}
