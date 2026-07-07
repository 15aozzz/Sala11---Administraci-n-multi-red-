import { Controller, Get, Post, Body, Param, ParseIntPipe, Delete } from '@nestjs/common';
import { MarcasService } from './marcas.service';

@Controller('marcas')
export class MarcasController {
  constructor(private readonly marcasService: MarcasService) {}

  @Post()
  createMarca(@Body('nombre') nombre: string) {
    if (!nombre) {
      throw new Error('El nombre de la marca es requerido');
    }
    return this.marcasService.createMarca(nombre);
  }

  @Get()
  getAllMarcas() {
    return this.marcasService.getAllMarcas();
  }

  @Get(':id')
  getMarcaById(@Param('id', ParseIntPipe) id: number) {
    return this.marcasService.getMarcaById(id);
  }

  @Post(':id/canales')
  asociarCanal(
    @Param('id', ParseIntPipe) id: number,
    @Body('canalId', ParseIntPipe) canalId: number,
  ) {
    return this.marcasService.asociarCanal(id, canalId);
  }

  @Delete(':id/canales/:canalId')
  desasociarCanal(
    @Param('id', ParseIntPipe) id: number,
    @Param('canalId', ParseIntPipe) canalId: number,
  ) {
    return this.marcasService.desasociarCanal(id, canalId);
  }
}
