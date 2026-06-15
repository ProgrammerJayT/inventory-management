import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: jest.fn().mockImplementation(() => ({
    supplier: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() },
  })),
}));

import { SuppliersService } from './suppliers.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SuppliersService', () => {
  let service: SuppliersService;
  let prisma: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      supplier: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuppliersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<SuppliersService>(SuppliersService);
  });

  describe('create', () => {
    it('should create a supplier', async () => {
      const dto = { name: 'Test Supplier', email: 'sup@test.com' };
      prisma.supplier.create.mockResolvedValue({ id: 's1', ...dto });

      const result = await service.create(dto as any);

      expect(result.name).toBe('Test Supplier');
      expect(prisma.supplier.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  describe('findAll', () => {
    it('should return active suppliers by default', async () => {
      const mockSuppliers = [{ id: 's1', name: 'A', isActive: true }];
      prisma.supplier.findMany.mockResolvedValue(mockSuppliers);

      const result = await service.findAll();

      expect(result).toEqual(mockSuppliers);
      expect(prisma.supplier.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { isActive: true } }),
      );
    });

    it('should include inactive when flag is true', async () => {
      prisma.supplier.findMany.mockResolvedValue([]);

      await service.findAll(true);

      expect(prisma.supplier.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: {} }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a supplier by id', async () => {
      const mockSupplier = { id: 's1', name: 'Test' };
      prisma.supplier.findUnique.mockResolvedValue(mockSupplier);

      const result = await service.findOne('s1');

      expect(result).toEqual(mockSupplier);
    });

    it('should throw NotFoundException if not found', async () => {
      prisma.supplier.findUnique.mockResolvedValue(null);

      await expect(service.findOne('bad-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a supplier', async () => {
      prisma.supplier.findUnique.mockResolvedValue({ id: 's1' });
      prisma.supplier.update.mockResolvedValue({ id: 's1', name: 'Updated' });

      const result = await service.update('s1', { name: 'Updated' } as any);

      expect(result.name).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should soft-delete by setting isActive false', async () => {
      prisma.supplier.findUnique.mockResolvedValue({ id: 's1' });
      prisma.supplier.update.mockResolvedValue({ id: 's1', isActive: false });

      const result = await service.remove('s1');

      expect(result.isActive).toBe(false);
      expect(prisma.supplier.update).toHaveBeenCalledWith({
        where: { id: 's1' },
        data: { isActive: false },
      });
    });
  });
});
