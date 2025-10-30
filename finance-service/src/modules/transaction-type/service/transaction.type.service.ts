// src/modules/transaction-type/service/transaction.type.service.ts
import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';
import { Not } from 'typeorm';
import { ResponseService } from '../../response/response.service';
import { TransactionTypeDto } from '../dtos/transaction.type.dto';
import { TransactionType } from '../models/transaction.type.model';

@Injectable()
export class TransactionTypeService {
    constructor(private readonly response: ResponseService) { }

    async createTransactionType(dto: TransactionTypeDto) {
        try {
            const transactionTypeByName = await TransactionType.findOne({
                where: { name: dto.name },
            });
            if (transactionTypeByName) {
                throw new BadRequestException(
                    `TransactionType with name '${dto.name}' already exists`,
                );
            }
            const transactionTypeByCode = await TransactionType.findOne({
                where: { transactionTypeCode: dto.transactionTypeCode },
            });
            if (transactionTypeByCode) {
                throw new BadRequestException(
                    `Transaction Type with code '${dto.transactionTypeCode}' already exists`,
                );
            }
            const transactionType = new TransactionType();
            transactionType.name = dto.name;
            transactionType.description = dto.description;
            const saved = await transactionType.save();
            return this.response.postResponse(saved.id);
        } catch (error) {
            throw new BadRequestException(`Saving transaction type failed: ${error.message}`);
        }
    }

    async getAllTransactionTypes() {
        return TransactionType.find({
            where: { status: Not(8) },
            order: { created_at: 'DESC' },
        });
    }

    async getSingleTransactionType(id: number): Promise<TransactionType> {
        const type = await TransactionType.findOne({
            where: { id, status: Not(8) },
        });
        if (!type)
            throw new BadRequestException(
                `TransactionType with ID ${id} not found`,
            );
        return type;
    }

    async updateTransactionType(id: number, dto: TransactionTypeDto) {
        try {
            const type = await TransactionType.findOne({
                where: { id, status: Not(8) },
            });

            if (!type) {
                throw new BadRequestException(`TransactionType with ID ${id} not found`);
            }

            if (
                dto.transactionTypeCode &&
                dto.transactionTypeCode !== type.transactionTypeCode
            ) {
                const codeExists = await TransactionType.findOne({
                    where: {
                        transactionTypeCode: dto.transactionTypeCode,
                        id: Not(id),
                        status: Not(8),
                    },
                });
                if (codeExists) {
                    throw new BadRequestException(
                        `Transaction type code '${dto.transactionTypeCode}' is already in use`,
                    );
                }
            }

            if (dto.name && dto.name !== type.name) {
                const nameExists = await TransactionType.findOne({
                    where: {
                        name: dto.name,
                        id: Not(id),
                        status: Not(8),
                    },
                });
                if (nameExists) {
                    throw new BadRequestException(
                        `Transaction type name '${dto.name}' is already in use`,
                    );
                }
            }

            type.transactionTypeCode = dto.transactionTypeCode ?? type.transactionTypeCode;
            type.name = dto.name ?? type.name;
            type.description = dto.description ?? type.description;

            await type.save();
            return this.response.updateResponse(id);
        } catch (error) {
            throw new BadRequestException(
                `Updating transaction type failed: ${error.message}`,
            );
        }
    }


    async deleteTransactionType(id: number) {
        try {
            const type = await TransactionType.findOne({
                where: { id, status: Not(8) },
            });
            if (!type)
                throw new BadRequestException(`TransactionType with ID ${id} not found`);

            type.status = 8;

            await TransactionType.update(id, type);
            return this.response.deleteResponse(id);
        } catch (error) {
            throw new BadRequestException(`Deleting transaction type failed: ${error.message}`);
        }
    }
}
