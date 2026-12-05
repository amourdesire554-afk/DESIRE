import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ClientEntity, type ClientStatus, type ClientType } from './entities/client.entity.js';

const CLIENT_TYPES: ClientType[] = ['individual', 'business'];
const CLIENT_STATUSES: ClientStatus[] = ['active', 'archived'];

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(ClientEntity)
    private readonly clients: Repository<ClientEntity>,
  ) {}

  async list(
    organisationId: string,
    filters: { search?: string; status?: string; limit?: string; offset?: string },
  ) {
    const limit = this.parseInteger(filters.limit, 50, 1, 100, 'limit');
    const offset = this.parseInteger(filters.offset, 0, 0, 1_000_000, 'offset');
    const status = filters.status ?? 'active';

    if (!CLIENT_STATUSES.includes(status as ClientStatus)) {
      throw new BadRequestException('Le statut demandé est invalide.');
    }

    const query = this.clients
      .createQueryBuilder('client')
      .where('client.organisation_id = :organisationId', { organisationId })
      .andWhere('client.status = :status', { status })
      .orderBy('client.name', 'ASC')
      .addOrderBy('client.created_at', 'DESC')
      .take(limit)
      .skip(offset);

    const search = filters.search?.trim();
    if (search) {
      query.andWhere(
        '(client.name ILIKE :search OR client.email ILIKE :search OR client.phone ILIKE :search OR client.tax_identifier ILIKE :search)',
        { search: `%${this.escapeLike(search)}%` },
      );
    }

    const [items, total] = await query.getManyAndCount();
    return { items, total, limit, offset };
  }

  async create(organisationId: string, input: Record<string, unknown>) {
    const values = this.validateInput(input, false);
    const client = this.clients.create({
      ...values,
      organisation: { id: organisationId },
    });
    return this.clients.save(client);
  }

  async importMany(organisationId: string, input: Record<string, unknown>) {
    if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 500) {
      throw new BadRequestException('L’import doit contenir entre 1 et 500 clients.');
    }

    const clients: ClientEntity[] = [];
    const errors: Array<{ row: number; message: string }> = [];

    input.items.forEach((item: unknown, index: number) => {
      if (typeof item !== 'object' || item === null || Array.isArray(item)) {
        errors.push({ row: index + 2, message: 'La ligne ne contient pas un client valide.' });
        return;
      }

      try {
        const values = this.validateInput(item as Record<string, unknown>, false);
        clients.push(this.clients.create({
          ...values,
          organisation: { id: organisationId },
        }));
      } catch (error) {
        errors.push({
          row: index + 2,
          message: error instanceof BadRequestException
            ? error.message
            : 'Les données de cette ligne sont invalides.',
        });
      }
    });

    if (clients.length > 0) await this.clients.save(clients);
    return { imported: clients.length, failed: errors.length, errors };
  }

  async update(
    organisationId: string,
    clientId: string,
    input: Record<string, unknown>,
  ) {
    const client = await this.clients.findOne({
      where: { id: clientId, organisation: { id: organisationId } },
    });
    if (!client) throw new NotFoundException('Client introuvable.');

    Object.assign(client, this.validateInput(input, true));
    return this.clients.save(client);
  }

  private validateInput(
    input: Record<string, unknown>,
    partial: boolean,
  ): Partial<ClientEntity> {
    const result: Partial<ClientEntity> = {};

    if (!partial || Object.hasOwn(input, 'name')) {
      const name = typeof input.name === 'string' ? input.name.trim() : '';
      if (!name || name.length > 180) {
        throw new BadRequestException('Le nom du client doit contenir entre 1 et 180 caractères.');
      }
      result.name = name;
    }

    if (!partial || Object.hasOwn(input, 'type')) {
      const type = input.type ?? 'business';
      if (typeof type !== 'string' || !CLIENT_TYPES.includes(type as ClientType)) {
        throw new BadRequestException('Le type doit être individual ou business.');
      }
      result.type = type as ClientType;
    }

    for (const [field, maxLength] of [
      ['email', 320],
      ['phone', 40],
      ['taxIdentifier', 80],
      ['address', 255],
      ['city', 100],
      ['notes', 5000],
    ] as const) {
      if (partial && !Object.hasOwn(input, field)) continue;
      const raw = input[field];
      if (raw === null || raw === '') {
        (result as Record<string, unknown>)[field] = null;
        continue;
      }
      if (typeof raw !== 'string' || raw.trim().length > maxLength) {
        throw new BadRequestException(`Le champ ${field} est invalide ou trop long.`);
      }
      const value = raw.trim();
      if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new BadRequestException('L’adresse courriel du client est invalide.');
      }
      (result as Record<string, unknown>)[field] = field === 'email' ? value.toLowerCase() : value;
    }

    if (!partial || Object.hasOwn(input, 'countryCode')) {
      const countryCode = input.countryCode;
      if (countryCode === null || countryCode === '') {
        result.countryCode = null;
      } else if (typeof countryCode !== 'string' || !/^[a-zA-Z]{2}$/.test(countryCode.trim())) {
        throw new BadRequestException('Le pays doit être indiqué avec un code ISO à deux lettres.');
      } else {
        result.countryCode = countryCode.trim().toUpperCase();
      }
    }

    if (Object.hasOwn(input, 'status')) {
      if (typeof input.status !== 'string' || !CLIENT_STATUSES.includes(input.status as ClientStatus)) {
        throw new BadRequestException('Le statut doit être active ou archived.');
      }
      result.status = input.status as ClientStatus;
    } else if (!partial) {
      result.status = 'active';
    }

    return result;
  }

  private parseInteger(
    raw: string | undefined,
    fallback: number,
    min: number,
    max: number,
    field: string,
  ) {
    if (raw === undefined) return fallback;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new BadRequestException(`${field} doit être un entier entre ${min} et ${max}.`);
    }
    return value;
  }

  private escapeLike(value: string) {
    return value.replace(/[\\%_]/g, '\\$&');
  }
}
