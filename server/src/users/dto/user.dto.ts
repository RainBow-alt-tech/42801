import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}

export class UpdateUserDto {
  @IsString()
  username?: string;

  @IsString()
  avatar?: string;
}

export class UserResponseDto {
  id: number;
  email: string;
  username: string;
  avatar: string;
  isActive: boolean;
  createdAt: Date;
}
