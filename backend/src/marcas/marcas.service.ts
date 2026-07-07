import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MarcasService {
  constructor(private prisma: PrismaService) {}

  async createMarca(nombre: string) {
    return this.prisma.marca.create({
      data: { nombre },
    });
  }

  async getAllMarcas() {
    return this.prisma.marca.findMany({
      include: {
        canales: {
          include: {
            canal: true,
          },
        },
      },
    });
  }

  async getMarcaById(id: number) {
    const marca = await this.prisma.marca.findUnique({
      where: { id },
      include: {
        canales: {
          include: {
            canal: true,
          },
        },
      },
    });
    if (!marca) throw new NotFoundException('Marca no encontrada');
    return marca;
  }

  async asociarCanal(marcaId: number, canalId: number) {
    // Verificar que existen
    const marca = await this.prisma.marca.findUnique({ where: { id: marcaId } });
    if (!marca) throw new NotFoundException('Marca no encontrada');
    
    const canal = await this.prisma.canal.findUnique({ where: { id: canalId } });
    if (!canal) throw new NotFoundException('Canal no encontrado');

    // Usar upsert para evitar errores de clave duplicada si ya están asociados
    return this.prisma.canalMarca.upsert({
      where: {
        canalId_marcaId: { canalId, marcaId },
      },
      update: {},
      create: {
        canalId,
        marcaId,
      },
    });
  }

  async desasociarCanal(marcaId: number, canalId: number) {
    return this.prisma.canalMarca.delete({
      where: {
        canalId_marcaId: { canalId, marcaId },
      },
    });
  }
}
