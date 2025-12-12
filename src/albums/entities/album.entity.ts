import { 
  ManyToOne,
  OneToMany, 
  Column, 
  Entity, 
  JoinColumn, 
  PrimaryGeneratedColumn 
} from "typeorm";
import { Artist } from "../../artists/entities/artist.entity";
import { Track } from "../../tracks/entities/track.entity";

// export interface Album {
//   id: string; // uuid v4
//   name: string;
//   year: number;
//   artistId: string | null; // refers to Artist
// }


@Entity('albums')
export class Album {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  year: number;

  @Column({ nullable: true })
  artistId: string | null;

  @ManyToOne(() => Artist, (artist) => artist.albums, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'artistId' })
  artist: Artist | null;

  @OneToMany(() => Track, (track) => track.album)
  tracks: Track[];
}
