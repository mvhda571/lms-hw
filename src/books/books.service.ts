import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly books: Repository<Book>,
  ) {}

  findAll(): Promise<Book[]> {
    return this.books.find({ order: { id: 'ASC' } });
  }

  create(dto: CreateBookDto): Promise<Book> {
    return this.books.save(this.books.create(dto));
  }
}
