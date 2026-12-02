import {
  ConflictException,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity.js';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email && !password) return;
    if (!email || !password) {
      throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to seed an admin.');
    }

    const existing = await this.users.findOne({ where: { email } });
    if (existing) {
      if (existing.role !== UserRole.ADMIN) {
        throw new Error(
          `ADMIN_EMAIL ${email} is already registered as a non-admin user.`,
        );
      }
      return;
    }

    await this.users.save(
      this.users.create({
        email,
        passwordHash: await hash(password, 12),
        role: UserRole.ADMIN,
      }),
    );
  }

  async create(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    if (await this.users.existsBy({ email: normalizedEmail })) {
      throw new ConflictException('An account with this email already exists.');
    }

    return this.users.save(
      this.users.create({
        email: normalizedEmail,
        passwordHash: await hash(password, 12),
        role: UserRole.USER,
      }),
    );
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  findById(id: number): Promise<User | null> {
    return this.users.findOne({ where: { id } });
  }
}
