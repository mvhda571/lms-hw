import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Book } from '../books/book.entity.js';
import { User } from '../users/user.entity.js';

@Entity('reviews')
@Check('rating BETWEEN 1 AND 5')
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'integer' })
  rating: number;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Book, (book) => book.reviews, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  book: Relation<Book>;

  @ManyToOne(() => User, (user) => user.reviews, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;
}
