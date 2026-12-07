import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create an announcement
  async create(userId: number, data: CreateAnnouncementDto) {
    const estate = await this.prisma.estate.findUnique({
      where: { id: data.estateId },
    });

    if (!estate) {
      throw new NotFoundException('Estate not found.');
    }

    return this.prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        published: data.published ?? false,
        estateId: data.estateId,
        createdById: userId,
      },
      include: {
        estate: true,
      },
    });
  }

  // List published announcements
  async findPublished() {
    return this.prisma.announcement.findMany({
      where: {
        published: true,
      },
      include: {
        estate: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // List all announcements for management
  async findAll() {
    return this.prisma.announcement.findMany({
      include: {
        estate: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // View one announcement
  async findOne(id: number, canViewUnpublished: boolean) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
      include: {
        estate: true,
      },
    });

    if (!announcement) {
      throw new NotFoundException('Announcement not found.');
    }

    if (!announcement.published && !canViewUnpublished) {
      throw new NotFoundException('Announcement not found.');
    }

    return announcement;
  }

  // Update an announcement
  async update(
    id: number,
    data: {
      title?: string;
      content?: string;
      published?: boolean;
    },
  ) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement) {
      throw new NotFoundException('Announcement not found.');
    }

    if (
      data.title !== undefined &&
      data.title.trim().length < 5
    ) {
      throw new BadRequestException(
        'Announcement title must contain at least 5 characters.',
      );
    }

    if (
      data.content !== undefined &&
      data.content.trim().length < 10
    ) {
      throw new BadRequestException(
        'Announcement content must contain at least 10 characters.',
      );
    }

    return this.prisma.announcement.update({
      where: { id },
      data,
      include: {
        estate: true,
      },
    });
  }

  // Delete an announcement
  async remove(id: number) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement) {
      throw new NotFoundException('Announcement not found.');
    }

    return this.prisma.announcement.delete({
      where: { id },
    });
  }
}