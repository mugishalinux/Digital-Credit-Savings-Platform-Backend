import { Injectable, BadRequestException, HttpStatus } from '@nestjs/common';
import { LoanType } from '../models/loan.type.model';
import { LoanTypeDto } from '../dtos/loan.type.dto';
import { LoanTypeUpdateDto } from '../dtos/loan.type.update.dto';
import { ResponseService } from 'src/modules/response/response.service';
import { Not } from 'typeorm';
import { FilterHelper } from 'src/modules/helpers/filter.helper';

@Injectable()
export class LoanTypeService {
    constructor(private readonly response: ResponseService,) { }

    async createLoanType(dto: LoanTypeDto) {
        try {
            const existingLoanType = await LoanType.findOne({
                where: [
                    { name: dto.name, status: Not(8) },
                    { loanTypeCode: dto.loanTypeCode, status: Not(8) }
                ]
            });

            if (existingLoanType) {
                throw new BadRequestException('Loan type with this name or code already exists');
            }

            if (dto.minDurationMonths > dto.maxDurationMonths) {
                throw new BadRequestException('Minimum duration cannot be greater than maximum duration');
            }

            if (dto.minAmount > dto.maxAmount) {
                throw new BadRequestException('Minimum amount cannot be greater than maximum amount');
            }

            const loanType = new LoanType();
            loanType.name = dto.name;
            loanType.description = dto.description;
            loanType.interestRate = dto.interestRate;
            loanType.minDurationMonths = dto.minDurationMonths;
            loanType.maxDurationMonths = dto.maxDurationMonths;
            loanType.minAmount = dto.minAmount;
            loanType.maxAmount = dto.maxAmount;
            loanType.loanTypeCode = dto.loanTypeCode;

            await loanType.save();

            return this.response.postResponse(loanType.id);
        } catch (error) {
            throw new BadRequestException(`Failed to create loan type: ${error.message}`);
        }
    }

    async getAllLoanTypes() {
        try {
            const loanTypes = await LoanType.find({
                where: { status: Not(8) },
                order: { created_at: 'DESC' }
            });

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                loanTypes
            );
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve loan types: ${error.message}`);
        }
    }

    async getLoanTypeById(id: number) {
        try {
            const loanType = await LoanType.findOne({
                where: { id, status: Not(8) }
            });

            if (!loanType) {
                throw new BadRequestException(`Loan type with ID ${id} not found`);
            }

            return this.response.customRespose(
                "success",
                HttpStatus.OK,
                loanType
            );
        } catch (error) {
            throw new BadRequestException(`Failed to retrieve loan type: ${error.message}`);
        }
    }

    async updateLoanType(id: number, dto: LoanTypeUpdateDto) {
        try {
            const loanType = await LoanType.findOne({
                where: { id, status: Not(8) }
            });

            if (!loanType) {
                throw new BadRequestException(`Loan type with ID ${id} not found`);
            }

            const existingLoanType = await LoanType.findOne({
                where: [
                    { name: dto.name, status: Not(8), id: Not(id) },
                    { loanTypeCode: dto.loanTypeCode, status: Not(8), id: Not(id) }
                ]
            });

            if (existingLoanType) {
                throw new BadRequestException('Loan type with this name or code already exists');
            }

            if (dto.minDurationMonths > dto.maxDurationMonths) {
                throw new BadRequestException('Minimum duration cannot be greater than maximum duration');
            }

            if (dto.minAmount > dto.maxAmount) {
                throw new BadRequestException('Minimum amount cannot be greater than maximum amount');
            }

            loanType.name = dto.name;
            loanType.description = dto.description;
            loanType.interestRate = dto.interestRate;
            loanType.minDurationMonths = dto.minDurationMonths;
            loanType.maxDurationMonths = dto.maxDurationMonths;
            loanType.minAmount = dto.minAmount;
            loanType.maxAmount = dto.maxAmount;
            loanType.loanTypeCode = dto.loanTypeCode;

            await loanType.save();

            return this.response.updateResponse(loanType.id);
        } catch (error) {
            throw new BadRequestException(`Failed to update loan type: ${error.message}`);
        }
    }

    async deleteLoanType(id: number) {
        try {
            const loanType = await LoanType.findOne({
                where: { id, status: Not(8) }
            });

            if (!loanType) {
                throw new BadRequestException(`Loan type with ID ${id} not found`);
            }

            loanType.status = 8;
            await loanType.save();

            return this.response.deleteResponse(loanType.id);
        } catch (error) {
            throw new BadRequestException(`Failed to delete loan type: ${error.message}`);
        }
    }
}