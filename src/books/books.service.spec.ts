import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BooksService } from './books.service.js';
import { Book } from './book.entity.js';

describe('BooksService', () => {
  let service: BooksService;
  const repo = {
    find: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [BooksService, { provide: getRepositoryToken(Book), useValue: repo }],
    }).compile();

    service = module.get(BooksService);
  });

  it('findAll kitoblarni id bo‘yicha tartiblab qaytaradi', async () => {
    const books = [{ id: 1, title: 'O‘tkan kunlar', author: 'Abdulla Qodiriy' }];
    repo.find.mockResolvedValue(books);

    await expect(service.findAll()).resolves.toEqual(books);
    expect(repo.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
  });

  it('create yangi kitobni saqlaydi va qaytaradi', async () => {
    const dto = { title: 'Mehrobdan chayon', author: 'Abdulla Qodiriy' };
    repo.create.mockReturnValue(dto);
    repo.save.mockResolvedValue({ id: 2, ...dto });

    await expect(service.create(dto)).resolves.toEqual({ id: 2, ...dto });
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(dto);
  });
});
