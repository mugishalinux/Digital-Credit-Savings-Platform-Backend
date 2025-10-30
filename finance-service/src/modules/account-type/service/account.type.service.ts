import {
    BadGatewayException,
    BadRequestException,
    Injectable,
} from '@nestjs/common';
import { ResponseService } from 'src/modules/response/response.service';
import { Not } from 'typeorm';
import { AccountTypeDto } from '../dto/account.type.dto';
import { AccountType } from '../models/account.type.model';


@Injectable()
export class AccountTypeService {
    constructor(private readonly response: ResponseService) { }

    async createAccountType(dto: AccountTypeDto) {
        try {
            const accountTypeName = await AccountType.findOne({ where: { name: dto.name } });
            if (accountTypeName) {
                throw new BadRequestException(
                    `Account type '${dto.name}' already exists`,
                );
            }
            const accountTypeCode = await AccountType.findOne({ where: { accountTypeCode: dto.accountTypeCode } });
            if (accountTypeCode) {
                throw new BadRequestException(
                    `Account type code '${dto.accountTypeCode}' already exists`,
                );
            }
            const accountType = new AccountType();
            accountType.name = dto.name;
            accountType.description = dto.description;
            accountType.accountTypeCode = dto.accountTypeCode;
            accountType.status = 1;
            const saved = await accountType.save();
            return this.response.postResponse(saved.id);
        } catch (error) {
            throw new BadRequestException(
                `Saving account type failed: ${error.message}`,
            );
        }
    }
    async getAllAccountTypes() {
        return AccountType.find({
            where: { status: Not(8) },
        });
    }

    async getSingleAccountType(id: number): Promise<AccountType> {
        const accountType = await AccountType.findOne({
            where: { id, status: Not(8) },
        });

        if (!accountType) {
            throw new BadRequestException(`Account type with ID ${id} not found`);
        }

        return accountType;
    }
    async updateAccountType(id: number, dto: AccountTypeDto) {
        try {
            const accountType = await AccountType.findOne({
                where: { id, status: Not(8) },
            });

            if (!accountType) {
                throw new BadRequestException(`Account type with ID ${id} not found`);
            }

            if (dto.name && dto.name !== accountType.name) {
                const existsByName = await AccountType.findOne({
                    where: { name: dto.name },
                });
                if (existsByName) {
                    throw new BadRequestException(
                        `Account type '${dto.name}' already exists`,
                    );
                }
            }
            if (dto.accountTypeCode && dto.accountTypeCode !== accountType.accountTypeCode) {
                const accountTypeByCode = await AccountType.findOne({
                    where: { accountTypeCode: dto.accountTypeCode },
                });
                if (accountTypeByCode) {
                    throw new BadRequestException(
                        `Account type code '${dto.accountTypeCode}' already exists`,
                    );
                }
            }


            accountType.name = dto.name;
            accountType.description = dto.description;
            accountType.accountTypeCode = dto.accountTypeCode;

            await AccountType.update(id, accountType);
            return this.response.updateResponse(id);
        } catch (error) {
            throw new BadGatewayException(
                `Updating account type failed: ${error.message}`,
            );
        }
    }

    async deleteAccountType(id: number) {
        const accountType = await AccountType.findOne({
            where: { id, status: Not(8) },
        });

        if (!accountType) {
            throw new BadRequestException(`Account type with ID ${id} not found`);
        }

        try {
            accountType.status = 8;
            await AccountType.update(accountType.id, accountType);
            return this.response.deleteResponse(accountType.id);
        } catch (error) {
            throw new BadRequestException(`Deleting failed: ${error.message}`);
        }
    }
}
