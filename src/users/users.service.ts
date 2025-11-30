import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-user.dto';
import { users } from '../storage/database';
import { randomUUID } from 'crypto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid user id');
    }
  }

  private sanitize(user: User): Omit<User, 'password'> {
    const copy = { ...user };
    delete copy.password;
    return copy;
  }

  create(createUserDto: CreateUserDto): Omit<User, 'password'> {
    if (!createUserDto.login || !createUserDto.password) {
      throw new BadRequestException('Missing required fields');
    }

    const now = Date.now();
    const newUser = {
      ...createUserDto,
      id: randomUUID(),
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    users.push(newUser);
    return this.sanitize(newUser);
  }

  findAll(): Omit<User, 'password'>[] {
    return users.map((u) => this.sanitize(u));
  }

  findOne(id: string): Omit<User, 'password'> {
    this.validateUuid(id);
    const user = users.find((u) => u.id === id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.sanitize(user);
  }

  update(
    id: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Omit<User, 'password'> {
    this.validateUuid(id);

    const { oldPassword, newPassword } = updatePasswordDto;
    if (!oldPassword || !newPassword) {
      throw new BadRequestException('Missing required fields');
    }

    const user = users.find((u) => u.id === id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.password !== oldPassword) {
      throw new ForbiddenException('Old password is incorrect');
    }

    user.password = newPassword;
    user.version += 1;
    const now = Date.now();
    user.updatedAt = now > user.updatedAt ? now : user.updatedAt + 1;
    return this.sanitize(user);
  }

  remove(id: string): void {
    this.validateUuid(id);

    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) {
      throw new NotFoundException('User not found');
    }
    users.splice(idx, 1);
    return;
  }
}
