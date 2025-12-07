import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-user.dto';
// import { users } from '../storage/database';
// import { randomUUID } from 'crypto';
import { User, SanitizedUser } from './entities/user.entity';
import * as bcrypt from 'bcrypt';




@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  private validateUuid(id: string): void {
    const uuidv4Check =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidv4Check.test(id)) {
      throw new BadRequestException('Invalid user id');
    }
  }

  private sanitize(user: User): SanitizedUser {
    return {
      id: user.id,
      login: user.login,
      version: user.version,
      createdAt: user.createdAt.getTime(),
      updatedAt: user.updatedAt.getTime(),
    };
  }

  async create(createUserDto: CreateUserDto): Promise<SanitizedUser> {
    if (!createUserDto.login || !createUserDto.password) {
      throw new BadRequestException('Missing required fields');
    }

    const now = Date.now();
    const hashedPassword  = await bcrypt.hash(createUserDto.password, 10);
    const newUser = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    await this.usersRepository.save(newUser);
    return this.sanitize(newUser);
  }

  async findAll(): Promise<SanitizedUser[]> {
    const users = await this.usersRepository.find();
    return users.map((u) => this.sanitize(u));
  }

  async findOne(id: string): Promise<SanitizedUser> {
    this.validateUuid(id);
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.sanitize(user);
  }

  async update(
    id: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<SanitizedUser> {
    this.validateUuid(id);

    const { oldPassword, newPassword } = updatePasswordDto;
    if (!oldPassword || !newPassword) {
      throw new BadRequestException('Missing required fields');
    }

    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new ForbiddenException('Old password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
    return this.sanitize(user);
  }

  async remove(id: string): Promise<void> {
    this.validateUuid(id);
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersRepository.delete(id);
  }
}
