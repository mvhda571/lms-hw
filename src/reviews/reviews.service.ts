import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from '../books/book.entity.js';
import { AuthenticatedUser } from '../auth/jwt.strategy.js';
import { User } from '../users/user.entity.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { Review } from './review.entity.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviews: Repository<Review>,
    @InjectRepository(Book)
    private readonly books: Repository<Book>,
  ) {}

  async findAll() {
    const reviews = await this.reviews.find({
      relations: { book: true },
      order: { id: 'ASC' },
    });
    return reviews.map(({ id, text, rating, createdAt, book }) => ({
      id,
      text,
      rating,
      createdAt,
      book: { id: book.id, title: book.title, author: book.author },
    }));
  }

  async create(dto: CreateReviewDto, user: AuthenticatedUser) {
    const book = await this.books.findOne({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found.');

    const author = new User();
    author.id = user.id;
    const review = await this.reviews.save(
      this.reviews.create({
        text: dto.text,
        rating: dto.rating,
        book,
        user: author,
      }),
    );

    return {
      id: review.id,
      text: review.text,
      rating: review.rating,
      createdAt: review.createdAt,
      book: { id: book.id, title: book.title, author: book.author },
    };
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.reviews.delete(id);
    if (!result.affected) throw new NotFoundException('Review not found.');
    return { message: 'Review deleted.' };
  }
}
