import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { YoutubeService } from './youtube.service';

@Controller('youtube')
export class YoutubeController {
  constructor(private readonly youtubeService: YoutubeService) {}

  @Get('search')
  async searchChannels(@Query('q') q?: string) {
    if (!q) {
      throw new BadRequestException('El parámetro de búsqueda "q" es requerido');
    }
    return this.youtubeService.searchChannels(q);
  }
}
